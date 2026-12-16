import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

const baseField =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:outline-none focus:ring-2 focus:ring-teal-600/30 disabled:cursor-not-allowed disabled:bg-stone-50';

const borderNormal = 'border-stone-300 focus:border-teal-700';
const borderError = 'border-red-400 focus:border-red-500 focus:ring-red-500/25';

interface FieldWrapProps {
  label: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function FieldWrap({ label, htmlFor, error, hint, required, children }: FieldWrapProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="ml-0.5 text-red-500" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: string;
  icon?: LucideIcon;
}

export function Input({ label, error, hint, icon: Icon, id, required, ...props }: InputProps) {
  return (
    <FieldWrap label={label} htmlFor={id} error={error} hint={hint} required={required}>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
        )}
        <input
          id={id}
          required={required}
          aria-invalid={!!error}
          className={`${baseField} ${error ? borderError : borderNormal} ${Icon ? 'pl-9' : ''}`}
          {...props}
        />
      </div>
    </FieldWrap>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string | null;
  hint?: string;
}

export function Textarea({ label, error, hint, id, required, ...props }: TextareaProps) {
  return (
    <FieldWrap label={label} htmlFor={id} error={error} hint={hint} required={required}>
      <textarea
        id={id}
        required={required}
        aria-invalid={!!error}
        className={`${baseField} ${error ? borderError : borderNormal} min-h-[110px] resize-y`}
        {...props}
      />
    </FieldWrap>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string | null;
  hint?: string;
  children: ReactNode;
}

export function Select({ label, error, hint, id, required, children, ...props }: SelectProps) {
  return (
    <FieldWrap label={label} htmlFor={id} error={error} hint={hint} required={required}>
      <select
        id={id}
        required={required}
        aria-invalid={!!error}
        className={`${baseField} ${error ? borderError : borderNormal}`}
        {...props}
      >
        {children}
      </select>
    </FieldWrap>
  );
}
