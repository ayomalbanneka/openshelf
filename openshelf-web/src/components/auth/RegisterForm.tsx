'use client';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { getErrorMessage } from '@/lib/errors';
import { Field, Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { PasswordStrength } from './PasswordStrength';
import { PasswordInput } from './AuthParts';
import { usePwnedCheck } from './usePwnedCheck';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name (at least 2 characters)'),
  email: z.string().trim().email('Enter an email address like name@example.com'),
  password: z.string().min(8, 'Use at least 8 characters'),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const { register: registerUser, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    control,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const password = useWatch({ control, name: 'password', defaultValue: '' });
  const { pwned, checking } = usePwnedCheck(password);

  const onSubmit = async (data: FormData) => {
    if (pwned) {
      setError('password', {
        message: 'This password has appeared in a data breach. Choose a different one.',
      });
      setFocus('password');
      return;
    }
    try {
      await registerUser(data.name, data.email, data.password);
      router.push('/verify-email');
    } catch (err: unknown) {
      setError('root', {
        message: getErrorMessage(err, "We couldn't create your account. Try again."),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {errors.root && (
        <Alert tone="error" title="Couldn't create your account">
          {errors.root.message}
        </Alert>
      )}

      <Field
        label="Name"
        id="name"
        hint="Shown on your uploads and comments."
        error={errors.name?.message}
      >
        <Input type="text" autoComplete="name" autoCapitalize="words" {...register('name')} />
      </Field>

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

      <div className="flex flex-col gap-2">
        <Field
          label="Password"
          id="password"
          hint="At least 8 characters."
          error={errors.password?.message}
        >
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </Field>
        <PasswordStrength password={password} pwned={pwned} checking={checking} />
      </div>

      <Button type="submit" block disabled={isLoading || pwned === true} className="mt-1">
        {isLoading && <Spinner />}
        {isLoading ? 'Creating your account…' : 'Create account'}
      </Button>
      <p className="text-xs text-ink-2">
        We&apos;ll email you a six-digit code to confirm the address.
      </p>
    </form>
  );
}
