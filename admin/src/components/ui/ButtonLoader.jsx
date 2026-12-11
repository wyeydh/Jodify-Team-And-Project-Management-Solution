export default function ButtonLoader({
  loading = false,
  loadingText = 'Please wait...',
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  icon: Icon = null,
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    outline:
      'border border-primary-500/60 text-primary-400 hover:bg-primary-950/40 bg-transparent rounded-xl font-semibold transition-all duration-200',
    ghost:
      'text-gray-300 hover:bg-gray-800/80 bg-transparent rounded-xl font-medium transition-all duration-200',
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-xl gap-2.5',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center select-none ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${
        isDisabled
          ? 'opacity-70 cursor-not-allowed pointer-events-none transform-none'
          : ''
      } ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <span
            aria-hidden="true"
            className="relative inline-block w-4 h-4 shrink-0 rounded-full border-2 border-white/25 border-t-white border-r-white/80 animate-spin"
            style={{ animationDuration: '0.65s' }}
          />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}
