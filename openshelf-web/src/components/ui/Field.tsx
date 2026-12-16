import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

/*
 * Form fields. One look for every input in the app: a visible label above, an
 * optional hint, the control, then the error. Field wires the control up so
 * screen readers hear the hint and the error (aria-describedby) and know the
 * value is wrong (aria-invalid); the control only needs an id.
 *
 *   <Field label="Email" id="email" error={errors.email?.message}>
 *     <Input type="email" autoComplete="email" {...register('email')} />
 *   </Field>
 */

const CONTROL =
  'w-full rounded-control border border-field bg-surface text-ink text-base sm:text-sm ' +
  'placeholder:text-ink-2/70 transition-[border-color,box-shadow] duration-100 ' +
  'hover:border-ink focus:outline-none focus-visible:outline-none focus:border-ink ' +
  'focus:shadow-[0_0_0_3px_var(--highlight)] ' +
  'aria-invalid:border-error aria-invalid:focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--status-error)_35%,transparent)] ' +
  'disabled:opacity-60 disabled:cursor-not-allowed read-only:bg-sunken';

/** 44 px on touch, 40 px with a mouse, 36 px in compact (admin, desktop only). */
const HEIGHT = 'min-h-11 pointer-fine:min-h-10 px-3';

interface FieldProps {
  label: ReactNode;
  /** The control's id. The control itself gets it from Field. */
  id: string;
  hint?: ReactNode;
  error?: string;
  /** Shown after the label: "Optional". Required is the default and isn't marked. */
  optional?: boolean;
  /** Something on the label's line, right-aligned, e.g. a "Forgot password?" link. */
  action?: ReactNode;
  /** Visually hide the label (it's still read out). For fields labelled by context. */
  hideLabel?: boolean;
  className?: string;
  children: ReactElement;
}

export function Field({
  label,
  id,
  hint,
  error,
  optional,
  action,
  hideLabel,
  className,
  children,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const child = Children.only(children);
  const control = isValidElement<Record<string, unknown>>(child)
    ? cloneElement(child, {
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
      })
    : child;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className={cn('flex items-baseline justify-between gap-3', hideLabel && 'sr-only')}>
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {optional && <span className="ml-1.5 font-normal text-ink-2">Optional</span>}
        </label>
        {action}
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-ink-2 -mt-0.5">
          {hint}
        </p>
      )}
      {control}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-semibold text-error">
          <svg aria-hidden viewBox="0 0 16 16" className="mt-px size-3.5 shrink-0 fill-current">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v5h-1.5v-5Zm0 6.25h1.5v1.5h-1.5v-1.5Z" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, ComponentProps<'input'>>(function Input(
  { className, ...rest },
  ref
) {
  return <input ref={ref} className={cn(CONTROL, HEIGHT, className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<'textarea'>>(
  function Textarea({ className, rows = 4, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(CONTROL, 'px-3 py-2.5 leading-relaxed resize-y', className)}
        {...rest}
      />
    );
  }
);

export const Select = forwardRef<HTMLSelectElement, ComponentProps<'select'>>(function Select(
  { className, ...rest },
  ref
) {
  return (
    <select
      ref={ref}
      className={cn(
        CONTROL,
        HEIGHT,
        'appearance-none pr-9 bg-no-repeat bg-[length:16px] bg-[position:right_0.65rem_center]',
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23808a8e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className
      )}
      {...rest}
    />
  );
});

/** A checkbox (or, with role="switch", a toggle) with its label to the right. */
export const Checkbox = forwardRef<
  HTMLInputElement,
  Omit<ComponentProps<'input'>, 'type'> & { label: ReactNode; description?: ReactNode }
>(function Checkbox({ label, description, className, id, role, ...rest }, ref) {
  const isSwitch = role === 'switch';
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex items-start gap-3 min-h-11 pointer-fine:min-h-9 py-1 cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-60',
        className
      )}
    >
      <input
        ref={ref}
        id={id}
        type="checkbox"
        role={role}
        className={cn(
          'peer shrink-0 cursor-pointer appearance-none border border-field bg-surface',
          'transition-colors duration-100 checked:border-ink checked:bg-ink',
          'focus-visible:shadow-[0_0_0_3px_var(--highlight)] focus-visible:outline-none',
          isSwitch
            ? 'relative mt-0.5 h-6 w-10 rounded-full before:absolute before:left-0.5 before:top-0.5 before:size-[18px] before:rounded-full before:bg-ink-2 before:transition-transform before:duration-150 checked:before:translate-x-4 checked:before:bg-paper'
            : 'mt-0.5 size-5 rounded-[4px] bg-center bg-no-repeat checked:bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.5%27%3E%3Cpath d=%27m5 12 5 5 9-10%27/%3E%3C/svg%3E")] dark:checked:bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2315181a%27 stroke-width=%273.5%27%3E%3Cpath d=%27m5 12 5 5 9-10%27/%3E%3C/svg%3E")] bg-[length:14px]'
        )}
        {...rest}
      />
      <span className="flex flex-col gap-0.5 pt-0.5">
        <span className="text-sm font-semibold text-ink">{label}</span>
        {description && <span className="text-xs text-ink-2">{description}</span>}
      </span>
    </label>
  );
});

/** A group of related fields with a legend, e.g. "Exam details". */
export function Fieldset({
  legend,
  description,
  children,
  className,
}: {
  legend: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn('flex flex-col gap-4 min-w-0', className)}>
      <legend className="mb-1 font-display text-lg font-semibold">{legend}</legend>
      {description && <p className="-mt-3 text-sm text-ink-2">{description}</p>}
      {children}
    </fieldset>
  );
}
