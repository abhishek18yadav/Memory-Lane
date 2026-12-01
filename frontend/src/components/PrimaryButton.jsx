export default function PrimaryButton({ loading, children, className = '', ...props }) {
  return (
    <button
      disabled={loading || props.disabled}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-sienna px-7 font-medium text-ivory shadow-[0_12px_24px_-12px_rgba(156,74,44,.8)] transition-all hover:bg-sienna-dark active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="size-4 animate-spin rounded-full border-2 border-ivory/40 border-t-ivory"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
