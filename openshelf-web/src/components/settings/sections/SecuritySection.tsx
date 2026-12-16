'use client';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { toast } from '@/lib/toast';
import { getErrorMessage } from '@/lib/errors';
import { Field } from '@/components/ui/Field';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Panel } from '@/components/ui/Panel';
import { Spinner } from '@/components/ui/Spinner';
import { PasswordInput } from '@/components/auth/AuthParts';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { usePwnedCheck } from '@/components/auth/usePwnedCheck';

const schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(8, 'Use at least 8 characters'),
});
type PasswordData = z.infer<typeof schema>;

const PROVIDER = { GOOGLE: 'Google', GITHUB: 'GitHub' } as const;

export function SecuritySection() {
  const { user } = useAuthStore();
  const oauth = user?.oauthProvider ? PROVIDER[user.oauthProvider] : null;

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<PasswordData>({ resolver: zodResolver(schema) });
  const newPassword = useWatch({ control, name: 'newPassword', defaultValue: '' });
  const { pwned, checking } = usePwnedCheck(newPassword);

  const onSubmit = async (data: PasswordData) => {
    if (pwned) {
      setError('newPassword', {
        message: 'This password has appeared in a data breach. Choose a different one.',
      });
      setFocus('newPassword');
      return;
    }
    try {
      await api.users.changePassword(data);
      reset({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      setError('root', {
        message: getErrorMessage(err, "Your password wasn't changed. Try again."),
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {oauth ? (
        <Panel title="Password" headingLevel={3}>
          <p className="text-sm text-ink-2">
            You sign in with {oauth}, so there&apos;s no OpenShelf password to change. Manage your
            password in your {oauth} account.
          </p>
        </Panel>
      ) : (
        <Panel
          as="form"
          onSubmit={handleSubmit(onSubmit)}
          title="Change password"
          headingLevel={3}
          footer={
            <Button type="submit" disabled={isSubmitting || pwned === true}>
              {isSubmitting && <Spinner />}
              Change password
            </Button>
          }
        >
          <div className="flex max-w-[26rem] flex-col gap-5">
            {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
            <Field
              label="Current password"
              id="currentPassword"
              error={errors.currentPassword?.message}
            >
              <PasswordInput autoComplete="current-password" {...register('currentPassword')} />
            </Field>
            <div className="flex flex-col gap-2">
              <Field
                label="New password"
                id="newPassword"
                hint="At least 8 characters."
                error={errors.newPassword?.message}
              >
                <PasswordInput autoComplete="new-password" {...register('newPassword')} />
              </Field>
              <PasswordStrength password={newPassword} pwned={pwned} checking={checking} />
            </div>
          </div>
        </Panel>
      )}

      <Panel title="Delete your account" headingLevel={3} className="border-error/40">
        <p className="text-sm text-ink-2">
          This permanently deletes your account and all your data. We do it by hand for now, so
          email us from the address on your account.
        </p>
        <a
          href="mailto:support@openshelf.dev?subject=Delete%20my%20account"
          className={buttonClasses({ variant: 'danger', className: 'mt-4' })}
        >
          Email us to delete it
        </a>
      </Panel>
    </div>
  );
}
