import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Trash2, Eye, Edit2, ChevronLeft, ChevronRight, AlertOctagon } from 'lucide-react';
import toast from 'react-hot-toast';
import { incidentService } from '../services/incidentService';
import { serviceService } from '../services/serviceService';
import { teamService } from '../services/teamService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import { Card } from '../components/common/Card';
import Table from '../components/common/Table';
import { SeverityBadge, StatusBadge } from '../components/common/Badge';
import { PageLoader, ErrorState, EmptyState } from '../components/common/Loader';
import IncidentFormModal from '../components/incidents/IncidentFormModal';
import { formatDate, shortId } from '../utils/formatters';

export default function IncidentsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAdmin } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [services, setServices] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    severity: searchParams.get('severity') || '',
    status: searchParams.get('status') || '',
    service: '',
    assignedTo: '',
    sort: 'newest',
    page: 1,
  });

  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === 'true');
  const [editingIncident, setEditingIncident] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setFilters((prev) => ({ ...prev, search: q, page: 1 }));
    }
    if (searchParams.get('new') === 'true') {
      setModalOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loadMetadata = useCallback(async () => {
    try {
      const [svcRes, teamRes] = await Promise.all([
        serviceService.getAll(),
        teamService.getAll(),
      ]);
      setServices(svcRes.data.services || []);
      setMembers(teamRes.data.members || []);
    } catch {
      // Non-fatal
    }
  }, []);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: filters.page,
        limit: 10,
        sort: filters.sort,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.severity) params.severity = filters.severity;
      if (filters.status) params.status = filters.status;
      if (filters.service) params.service = filters.service;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;

      const res = await incidentService.getAll(params);
      setIncidents(res.data.incidents || []);
      setPagination(res.data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch incidents'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    const timer = setTimeout(fetchIncidents, 200);
    return () => clearTimeout(timer);
  }, [fetchIncidents]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this incident?')) return;
    try {
      await incidentService.remove(id);
      toast.success('Incident deleted');
      fetchIncidents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete incident'));
    }
  };

  const canEdit = (row) => {
    if (isAdmin) return true;
    const uid = user?.id || user?._id;
    return row.createdBy?._id === uid || row.assignedTo?._id === uid;
  };

  const columns = [
    {
      key: '_id',
      header: 'ID',
      render: (row) => <span className="font-mono text-xs text-[#6E6A63] whitespace-nowrap">{shortId(row._id)}</span>,
    },
    {
      key: 'title',
      header: 'Title',
      render: (row) => <span className="font-semibold text-[#141414]">{row.title}</span>,
    },
    {
      key: 'service',
      header: 'Service',
      render: (row) => <span className="text-[#6B6B6B]">{row.service?.name || '—'}</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'assignedTo',
      header: 'Engineer',
      render: (row) => (
        <span className="text-[#6B6B6B]">{row.assignedTo?.name || 'Unassigned'}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row) => <span className="text-xs text-[#6B6B6B]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/incidents/${row._id}`)}
            title="View details"
            className="p-1.5 rounded-full text-[#6B6B6B] hover:text-[#141414] hover:bg-[#F3EFE6] cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          {canEdit(row) && (
            <button
              type="button"
              onClick={() => {
                setEditingIncident(row);
                setModalOpen(true);
              }}
              title="Edit incident"
              className="p-1.5 rounded-full text-[#6B6B6B] hover:text-[#141414] hover:bg-[#F3EFE6] cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={(e) => handleDelete(e, row._id)}
              title="Delete incident"
              className="p-1.5 rounded-full text-[#6B6B6B] hover:text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const updateFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value, page: 1 }));
  };

  return (
    <div className="space-y-5 pt-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141414]">Incident Management</h1>
          <p className="text-xs sm:text-sm text-[#6B6B6B]">
            Track, triage, and resolve technical incidents across your services.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingIncident(null);
            setModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          Report Incident
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by incident title..."
              value={filters.search}
              onChange={updateFilter('search')}
              className="w-full bg-[#FAF7F2] border border-[#E8E2D6] rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414]"
            />
          </div>

          <select
            value={filters.severity}
            onChange={updateFilter('severity')}
            className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs sm:text-sm text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filters.status}
            onChange={updateFilter('status')}
            className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs sm:text-sm text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={filters.service}
            onChange={updateFilter('service')}
            className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs sm:text-sm text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Services</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={updateFilter('sort')}
            className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs sm:text-sm text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </Card>

      <Card>
        {loading ? (
          <PageLoader message="Loading incidents..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchIncidents} />
        ) : incidents.length === 0 ? (
          <EmptyState
            icon={AlertOctagon}
            title="No incidents found"
            description="Try adjusting your search or filter criteria, or report a new incident."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setEditingIncident(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                Report Incident
              </Button>
            }
          />
        ) : (
          <>
            <Table
              columns={columns}
              data={incidents}
              onRowClick={(row) => navigate(`/incidents/${row._id}`)}
            />
            <div className="px-5 py-3.5 border-t border-[#E8E2D6] flex items-center justify-between text-xs text-[#6B6B6B]">
              <span>
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <IncidentFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchIncidents}
        incident={editingIncident}
        services={services}
        members={members}
      />
    </div>
  );
}
