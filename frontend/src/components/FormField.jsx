import { useId } from 'react';

export default function FormField({ label, error, hint, className = '', ...inputProps }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-11 rounded-xl border bg-ivory px-3.5 text-ink outline-none transition-colors placeholder:text-ink-soft/50 focus:border-sienna focus:ring-2 focus:ring-sienna/20 ${
          error ? 'border-sienna' : 'border-line'
        }`}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="text-sm text-sienna">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-soft">{hint}</p>
      )}
    </div>
  );
}
