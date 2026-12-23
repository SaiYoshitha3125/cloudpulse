import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-[#1A1918] hover:bg-[#33312E] text-[#F4F1EA] border border-[#1A1918]',
  secondary:
    'bg-[#FAF8F4] hover:bg-[#EAE5DC] text-[#1A1918] border border-[#D6D0C4]',
  danger:
    'bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] border border-[#FCA5A5]',
  ghost:
    'bg-transparent hover:bg-[#EAE5DC] text-[#6E6A63] hover:text-[#1A1918] border border-transparent',
};

const sizes = {
  sm: 'px-3.5 py-1.5 text-xs rounded-full gap-1.5',
  md: 'px-4 py-2 text-sm rounded-full gap-2',
  lg: 'px-6 py-2.5 text-sm rounded-full gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
