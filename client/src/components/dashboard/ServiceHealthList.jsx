import { useNavigate } from 'react-router-dom';
import { Server } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../common/Card';
import { ServiceStatusBadge, EnvironmentBadge } from '../common/Badge';
import { formatRelativeTime } from '../../utils/formatters';

export default function ServiceHealthList({ services = [] }) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Service Health Overview</CardTitle>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="text-xs font-medium text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
        >
          Manage services
        </button>
      </CardHeader>
      <CardContent className="p-0">
        {services.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#94A3B8]">
            No services registered yet.
          </div>
        ) : (
          <div className="divide-y divide-[#263248]/60">
            {services.map((svc) => (
              <div
                key={svc._id}
                onClick={() => navigate('/services')}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#172033]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#172033] border border-[#263248] flex items-center justify-center shrink-0">
                    <Server className="w-4 h-4 text-[#94A3B8]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[#F8FAFC] truncate">{svc.name}</p>
                      <EnvironmentBadge environment={svc.environment} />
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      Updated {formatRelativeTime(svc.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs text-[#94A3B8] hidden sm:inline">
                    {svc.activeIncidents} active incident{svc.activeIncidents === 1 ? '' : 's'}
                  </span>
                  <ServiceStatusBadge status={svc.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
