import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Server, Edit2, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { serviceService } from '../services/serviceService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import { Card, CardContent } from '../components/common/Card';
import { ServiceStatusBadge, EnvironmentBadge } from '../components/common/Badge';
import { PageLoader, ErrorState, EmptyState } from '../components/common/Loader';
import ServiceFormModal from '../components/services/ServiceFormModal';
import { formatDate } from '../utils/formatters';

export default function ServicesPage() {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [envFilter, setEnvFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (envFilter) params.environment = envFilter;
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await serviceService.getAll(params);
      setServices(res.data.services || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load services'));
    } finally {
      setLoading(false);
    }
  }, [envFilter, statusFilter, search]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleStatusQuickChange = async (svc, nextStatus) => {
    try {
      await serviceService.update(svc._id, { status: nextStatus });
      toast.success(`${svc.name} marked as ${nextStatus}`);
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update service status'));
    }
  };

  const handleDelete = async (svc) => {
    if (!window.confirm(`Delete service "${svc.name}"?`)) return;
    try {
      await serviceService.remove(svc._id);
      toast.success('Service deleted');
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete service'));
    }
  };

  return (
    <div className="space-y-5 pt-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141414]">
            Service Health &amp; Registry
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6B6B]">
            Manage monitored microservices and update operational health status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            className="bg-white border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Environments</option>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Statuses</option>
            <option value="operational">Operational</option>
            <option value="degraded">Degraded</option>
            <option value="down">Down</option>
          </select>

          {isAdmin && (
            <Button
              onClick={() => {
                setEditingService(null);
                setModalOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              Add Service
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading services..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchServices} />
      ) : services.length === 0 ? (
        <Card>
          <EmptyState
            icon={Server}
            title="No services found"
            description="No services match your current filters."
            action={
              isAdmin && (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingService(null);
                    setModalOpen(true);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Service
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((svc) => (
            <Card key={svc._id} className="flex flex-col justify-between">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-[#141414] truncate">
                        {svc.name}
                      </h3>
                      <EnvironmentBadge environment={svc.environment} />
                    </div>
                    <p className="text-xs text-[#6B6B6B] line-clamp-2">
                      {svc.description || 'No description provided.'}
                    </p>
                  </div>
                  <ServiceStatusBadge status={svc.status} />
                </div>

                {svc.endpoint && (
                  <div className="flex items-center gap-1.5 text-xs text-[#8E8E93] truncate">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate font-mono">{svc.endpoint}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-[#E8E2D6] flex items-center justify-between text-xs text-[#6B6B6B]">
                  <span>
                    <strong className="text-[#141414]">{svc.activeIncidentCount}</strong> active
                    incident{svc.activeIncidentCount === 1 ? '' : 's'}
                  </span>
                  <span>Created {formatDate(svc.createdAt)}</span>
                </div>

                {isAdmin && (
                  <div className="pt-2 flex items-center justify-between gap-2">
                    <select
                      value={svc.status}
                      onChange={(e) => handleStatusQuickChange(svc, e.target.value)}
                      className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3 py-1.5 text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
                    >
                      <option value="operational">Operational</option>
                      <option value="degraded">Degraded</option>
                      <option value="down">Down</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingService(svc);
                          setModalOpen(true);
                        }}
                        title="Edit service"
                        className="p-1.5 rounded-full text-[#6B6B6B] hover:text-[#141414] hover:bg-[#F3EFE6] cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(svc)}
                        title="Delete service"
                        className="p-1.5 rounded-full text-[#6B6B6B] hover:text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ServiceFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchServices}
        service={editingService}
      />
    </div>
  );
}
