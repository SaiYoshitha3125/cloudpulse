const baseInputClass =
  'w-full bg-[#FAF7F2] border border-[#E8E2D6] rounded-2xl px-4 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] focus:ring-1 focus:ring-[#141414] transition-colors disabled:opacity-60';

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#6B6B6B]">{label}</label>}
      <input
        className={`${baseInputClass} ${error ? 'border-[#DC2626]' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', rows = 4, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#6B6B6B]">{label}</label>}
      <textarea
        rows={rows}
        className={`${baseInputClass} ${error ? 'border-[#DC2626]' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#6B6B6B]">{label}</label>}
      <select
        className={`${baseInputClass} ${error ? 'border-[#DC2626]' : ''} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}
