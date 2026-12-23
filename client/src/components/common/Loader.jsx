import { Loader2, AlertTriangle, Inbox } from 'lucide-react';
import Button from './Button';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return <Loader2 className={`animate-spin text-[#141414] ${sizes[size]} ${className}`} />;
}

export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-3 text-[#6B6B6B]">
      <Spinner size="lg" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#F3EFE6] border border-[#E8E2D6] flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-[#6B6B6B]" />
      </div>
      <h4 className="text-sm font-semibold text-[#141414] mb-1">{title}</h4>
      {description && <p className="text-xs text-[#6B6B6B] max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#FEE2E2] border border-[#FCA5A5] flex items-center justify-center mb-3">
        <AlertTriangle className="w-5 h-5 text-[#DC2626]" />
      </div>
      <h4 className="text-sm font-semibold text-[#141414] mb-1">Unable to load</h4>
      <p className="text-xs text-[#6B6B6B] max-w-sm mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
