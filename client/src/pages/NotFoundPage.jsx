import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-5 bg-white border border-[#E8E2D6] rounded-3xl p-8">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#F2D665] flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-[#141414]" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B]">404 Error</p>
          <h1 className="text-2xl font-bold text-[#141414]">Page not found</h1>
          <p className="text-sm text-[#6B6B6B]">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>
        <Link to="/" className="inline-block">
          <Button>
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
