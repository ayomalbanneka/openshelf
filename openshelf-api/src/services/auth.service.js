import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import * as emailSvc from './email.service.js';
import { generateCode, codeExpiresAt } from '../utils/generateCode.js';

// Token helpers
const generateTokens = async (userId) => {
  // Access token — short lived, stateless
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });

  // Refresh token — random bytes, never a JWT
  // We store a SHA-256 hash in the DB; the raw token goes to the client only
  const rawRefreshToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await prisma.refreshToken.create({
    data: { userId, tokenHash, expiresAt },
  });

  return { accessToken, refreshToken: rawRefreshToken };
};

// Register
const register = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error('Email already in use');
    err.status = 409;
    throw err;
  }

  // Block registration if a pending staff invite exists for this email
  const pendingInvite = await prisma.staffInvite.findFirst({
    where: { email, usedAt: null, expiresAt: { gt: new Date() } },
  });
  if (pendingInvite) {
    const err = new Error(
      'This email has a pending staff invite. Please check your inbox and use the invite link to set up your account.'
    );
    err.status = 403;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

  // Generate and send verification code
  const code = generateCode();
  await prisma.emailVerification.create({
    data: {
      userId: user.id,
      code,
      type: 'EMAIL_VERIFICATION',
      expiresAt: codeExpiresAt(),
    },
  });

  await emailSvc.sendVerificationCode({ to: email, name, code });

  const tokens = await generateTokens(user.id);
  return { user, ...tokens };
};

// Verify email
const verifyEmail = async ({ userId, code }) => {
  const verification = await prisma.emailVerification.findFirst({
    where: {
      userId,
      code,
      type: 'EMAIL_VERIFICATION',
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!verification) {
    const err = new Error('Invalid or expired code');
    err.status = 400;
    throw err;
  }

  // Mark code as used and verify the user atomically
  await prisma.$transaction([
    prisma.emailVerification.update({
      where: { id: verification.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { isEmailVerified: true },
    }),
  ]);

  return { message: 'Email verified successfully' };
};

// Resend verification code
const resendVerificationCode = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  if (user.isEmailVerified) {
    const err = new Error('Email is already verified');
    err.status = 400;
    throw err;
  }

  // Invalidate old codes
  await prisma.emailVerification.updateMany({
    where: { userId, type: 'EMAIL_VERIFICATION', usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = generateCode();
  await prisma.emailVerification.create({
    data: {
      userId,
      code,
      type: 'EMAIL_VERIFICATION',
      expiresAt: codeExpiresAt(),
    },
  });

  await emailSvc.sendVerificationCode({
    to: user.email,
    name: user.name,
    code,
  });

  return { message: 'Verification code resent' };
};

// Login
const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  if (['ADMIN', 'MODERATOR'].includes(user.role)) {
    const err = new Error('Admin and moderator accounts must sign in through the admin portal.');
    err.status = 403;
    throw err;
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  const tokens = await generateTokens(user.id);
  return { user: safeUser, ...tokens };
};

// Admin login — sends a 2FA code
const adminLoginStep1 = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  if (!['ADMIN', 'MODERATOR'].includes(user.role)) {
    const err = new Error('Access denied');
    err.status = 403;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  // Generate and send admin login code
  // Invalidate previous codes first
  await prisma.emailVerification.updateMany({
    where: { userId: user.id, type: 'ADMIN_2FA', usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = generateCode();
  await prisma.emailVerification.create({
    data: {
      userId: user.id,
      code,
      type: 'ADMIN_2FA',
      expiresAt: codeExpiresAt(),
    },
  });

  await emailSvc.sendAdminLoginCode({
    to: user.email,
    name: user.name,
    code,
  });

  // Return userId so the frontend can pass it to step 2
  return { userId: user.id, message: 'Code sent to your email' };
};

// Admin login step 2 — verify code and issue tokens
const adminLoginStep2 = async ({ userId, code }) => {
  const verification = await prisma.emailVerification.findFirst({
    where: {
      userId,
      code,
      type: 'ADMIN_2FA',
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!verification) {
    const err = new Error('Invalid or expired code');
    err.status = 400;
    throw err;
  }

  // Re-fetch user and re-verify role — the userId came from the client
  // and the user's role may have changed between step 1 and step 2
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !user.isActive) {
    const err = new Error('Account not found or deactivated');
    err.status = 403;
    throw err;
  }

  if (!['ADMIN', 'MODERATOR'].includes(user.role)) {
    const err = new Error('Access denied');
    err.status = 403;
    throw err;
  }

  // Only mark the code as used after all checks pass
  await prisma.emailVerification.update({
    where: { id: verification.id },
    data: { usedAt: new Date() },
  });

  const { passwordHash: _passwordHash, ...safeUser } = user;
  const tokens = await generateTokens(user.id);
  return { user: safeUser, ...tokens };
};

// Forgot password - send reset code
const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to prevent email enumeration
  if (!user || !user.isActive) {
    return { message: 'If that email exists, a reset code has been sent' };
  }

  // Invalidate old reset codes
  await prisma.passwordReset.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = generateCode();
  await prisma.passwordReset.create({
    data: { userId: user.id, code, expiresAt: codeExpiresAt() },
  });

  await emailSvc.sendPasswordResetCode({
    to: user.email,
    name: user.name,
    code,
  });

  return { message: 'If that email exists, a reset code has been sent' };
};

// Reset password
const resetPassword = async ({ email, code, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    const err = new Error('Invalid or expired code');
    err.status = 400;
    throw err;
  }

  const reset = await prisma.passwordReset.findFirst({
    where: {
      userId: user.id,
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!reset) {
    const err = new Error('Invalid or expired code');
    err.status = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.passwordReset.update({
      where: { id: reset.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    }),
  ]);

  return { message: 'Password reset successfully' };
};

// Refresh token
const refreshAccessToken = async (rawToken) => {
  if (!rawToken) {
    const err = new Error('Refresh token required');
    err.status = 400;
    throw err;
  }

  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const record = await prisma.refreshToken.findUnique({ where: { tokenHash } });

  if (!record || record.revokedAt || record.expiresAt < new Date()) {
    const err = new Error('Invalid or expired refresh token');
    err.status = 401;
    throw err;
  }

  // Verify the user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: record.userId },
    select: { id: true, isActive: true },
  });

  if (!user || !user.isActive) {
    const err = new Error('User not found or deactivated');
    err.status = 401;
    throw err;
  }

  // Rotate: revoke the used token, issue a fresh pair
  await prisma.refreshToken.update({
    where: { id: record.id },
    data: { revokedAt: new Date() },
  });

  return await generateTokens(record.userId);
};

// Logout - revoke the refresh token
const logout = async (rawToken) => {
  if (!rawToken) return;

  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
};

export {
  register,
  verifyEmail,
  resendVerificationCode,
  login,
  logout,
  adminLoginStep1,
  adminLoginStep2,
  forgotPassword,
  resetPassword,
  refreshAccessToken,
  generateTokens,
};
