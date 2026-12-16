'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { PasswordInput } from './AuthParts';

const schema = z.object({
  email: z.string().trim().email('Enter an email address like name@example.com'),
  password: z.string().min(1, 'Enter your password'),
});

type FormData = z.infer<typeof schema>;

/** Only same-origin paths: never let ?next= send someone to another site. */
function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, isLoading } = useAuthStore();
  // The OAuth callback sends failures back here as ?error=…
  const oauthError = params.get('error');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      const { user } = useAuthStore.getState();
      if (user && !user.isEmailVerified) {
        router.push('/verify-email');
      } else {
        router.push(safeNext(params.get('next')) ?? '/browse');
      }
    } catch (err: unknown) {
      setError('root', {
        message: getErrorMessage(
          err,
          "We couldn't sign you in. Check your connection and try again."
        ),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {(errors.root || oauthError) && (
        <Alert tone="error" title="Couldn't sign in">
          {errors.root?.message ?? oauthError}
        </Alert>
      )}

      <Field label="Email" id="email" error={errors.email?.message}>
        <Input
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          {...register('email')}
        />
      </Field>

      <Field
        label="Password"
        id="password"
        error={errors.password?.message}
        action={
          <Link href="/forgot-password" className="prose-link text-sm">
            Forgot password?
          </Link>
        }
      >
        <PasswordInput autoComplete="current-password" {...register('password')} />
      </Field>

      <Button type="submit" block disabled={isLoading} className="mt-1">
        {isLoading && <Spinner />}
        {isLoading ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
