'use client';
import { useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { toast } from '@/lib/toast';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Panel } from '@/components/ui/Panel';
import { Spinner } from '@/components/ui/Spinner';
import { StatusPill } from '@/components/ui/StatusPill';
import { Avatar } from '@/components/shell/Avatar';

const BIO_MAX = 300;

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name (at least 2 characters)'),
  bio: z.string().max(BIO_MAX, `Keep it under ${BIO_MAX} characters`).optional(),
  website: z
    .string()
    .trim()
    .url('Enter a full address, starting with https://')
    .or(z.literal(''))
    .optional(),
  country: z.string().optional(),
  preferredLanguage: z.string().optional(),
});
type ProfileData = z.infer<typeof schema>;

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'si', label: 'සිංහල (Sinhala)' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
  { value: 'fr', label: 'Français (French)' },
  { value: 'de', label: 'Deutsch (German)' },
  { value: 'es', label: 'Español (Spanish)' },
  { value: 'zh', label: '中文 (Chinese)' },
  { value: 'ar', label: 'العربية (Arabic)' },
];

const COUNTRIES = [
  'Sri Lanka',
  'India',
  'United Kingdom',
  'United States',
  'Australia',
  'Canada',
  'Germany',
  'France',
  'Japan',
  'Singapore',
  'Other',
];

const ROLE_LABEL: Record<string, string> = { ADMIN: 'Admin', MODERATOR: 'Moderator' };

export function ProfileSection() {
  const { user, setUser } = useAuthStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      website: user?.website || '',
      country: user?.country || '',
      preferredLanguage: user?.preferredLanguage || 'en',
    },
  });
  const bio = useWatch({ control, name: 'bio' }) ?? '';

  if (!user) return null;

  const onSubmit = async (data: ProfileData) => {
    try {
      const updated = await api.users.updateProfile(data as Record<string, string>);
      setUser({ ...user, ...updated });
      reset(data);
      toast.success('Profile saved');
    } catch (err) {
      setError('root', { message: getErrorMessage(err, "Your changes weren't saved. Try again.") });
    }
  };

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('That photo is over 5 MB. Pick a smaller one.');
      return;
    }
    setPhotoError('');
    setUploading(true);
    try {
      const updated = await api.users.uploadAvatar(file);
      setUser({ ...user, avatarUrl: updated.avatarUrl });
    } catch (err) {
      setPhotoError(getErrorMessage(err, "The photo didn't upload. Try again."));
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async () => {
    setPhotoError('');
    try {
      const updated = await api.users.updateProfile({ avatarUrl: '' });
      setUser({ ...user, avatarUrl: updated.avatarUrl });
    } catch (err) {
      setPhotoError(getErrorMessage(err, "The photo wasn't removed. Try again."));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Account" headingLevel={3}>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[8rem_1fr]">
          <dt className="text-ink-2">Email</dt>
          <dd className="flex flex-wrap items-center gap-2 break-all">
            {user.email}
            <StatusPill tone={user.isEmailVerified ? 'success' : 'warning'}>
              {user.isEmailVerified ? 'Confirmed' : 'Not confirmed'}
            </StatusPill>
          </dd>
          {ROLE_LABEL[user.role] && (
            <>
              <dt className="text-ink-2">Role</dt>
              <dd>{ROLE_LABEL[user.role]}</dd>
            </>
          )}
        </dl>
      </Panel>

      <Panel title="Photo" headingLevel={3}>
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={user.name} src={user.avatarUrl} className="size-20 text-3xl" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
              >
                {uploading && <Spinner />}
                {uploading ? 'Uploading…' : user.avatarUrl ? 'Change photo' : 'Add a photo'}
              </Button>
              {user.avatarUrl && (
                <Button variant="ghost" size="sm" onClick={removePhoto}>
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-ink-2">JPG, PNG or WebP, up to 5 MB.</p>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhoto}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
            />
          </div>
        </div>
        {photoError && (
          <Alert tone="error" className="mt-4">
            {photoError}
          </Alert>
        )}
      </Panel>

      <Panel
        as="form"
        onSubmit={handleSubmit(onSubmit)}
        title="About you"
        headingLevel={3}
        footer={
          <>
            {isDirty && <span className="mr-auto text-sm text-ink-2">Unsaved changes</span>}
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting && <Spinner />}
              Save changes
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
          <Field label="Name" id="name" error={errors.name?.message}>
            <Input autoComplete="name" {...register('name')} />
          </Field>
          <Field
            label="Bio"
            id="bio"
            optional
            hint={`${bio.length} of ${BIO_MAX} characters`}
            error={errors.bio?.message}
          >
            <Textarea rows={3} {...register('bio')} />
          </Field>
          <Field label="Website" id="website" optional error={errors.website?.message}>
            <Input
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://"
              {...register('website')}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Country" id="country" optional>
              <Select autoComplete="country-name" {...register('country')}>
                <option value="">Not set</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Language you read most" id="preferredLanguage" optional>
              <Select {...register('preferredLanguage')}>
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Panel>
    </div>
  );
}
