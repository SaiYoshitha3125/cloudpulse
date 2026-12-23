import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { teamService } from '../services/teamService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { Card } from '../components/common/Card';
import Table from '../components/common/Table';
import { RoleBadge, SeverityBadge, StatusBadge } from '../components/common/Badge';
import { PageLoader, ErrorState, EmptyState } from '../components/common/Loader';
import Modal from '../components/common/Modal';
import { formatDate, getInitials, shortId } from '../utils/formatters';

export default function TeamPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [roleFilter, setRoleFilter] = useState('');

  const [selectedMember, setSelectedMember] = useState(null);
  const [memberIncidents, setMemberIncidents] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (roleFilter) params.role = roleFilter;
      const res = await teamService.getAll(params);
      setMembers(res.data.members || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load team members'));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(fetchTeam, 200);
    return () => clearTimeout(t);
  }, [fetchTeam]);

  const handleRoleChange = async (e, memberId) => {
    e.stopPropagation();
    const newRole = e.target.value;
    try {
      await teamService.updateRole(memberId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchTeam();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update role'));
    }
  };

  const openMemberDetails = async (member) => {
    setSelectedMember(member);
    setDetailLoading(true);
    try {
      const res = await teamService.getById(member._id);
      setMemberIncidents(res.data.assignedIncidents || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load member details'));
    } finally {
      setDetailLoading(false);
    }
  };

  const currentUserId = user?.id || user?._id;

  const columns = [
    {
      key: 'name',
      header: 'Member',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EAE5DC] border border-[#D6D0C4] flex items-center justify-center text-xs font-bold text-[#1A1918] shrink-0">
            {getInitials(row.name)}
          </div>
          <div>
            <p className="font-semibold text-[#141414]">{row.name}</p>
            <p className="text-xs text-[#6B6B6B]">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) =>
        isAdmin && row._id !== currentUserId ? (
          <div onClick={(e) => e.stopPropagation()}>
            <select
              value={row.role}
              onChange={(e) => handleRoleChange(e, row._id)}
              className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3 py-1 text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
            >
              <option value="engineer">Engineer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        ) : (
          <RoleBadge role={row.role} />
        ),
    },
    {
      key: 'assignedIncidentCount',
      header: 'Assigned Incidents',
      render: (row) => (
        <span className="text-sm font-medium text-[#141414]">
          {row.assignedIncidentCount}{' '}
          <span className="text-xs font-normal text-[#6B6B6B]">
            ({row.activeIncidentCount} active)
          </span>
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (row) => <span className="text-xs text-[#6B6B6B]">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-5 pt-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141414]">Team &amp; Roles</h1>
          <p className="text-xs sm:text-sm text-[#6B6B6B]">
            View team members, workload distribution, and role permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white border border-[#E8E2D6] rounded-full pl-9 pr-4 py-2 text-xs text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-white border border-[#E8E2D6] rounded-full px-3.5 py-2 text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="engineer">Engineer</option>
          </select>
        </div>
      </div>

      <Card>
        {loading ? (
          <PageLoader message="Loading team members..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTeam} />
        ) : members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No team members found"
            description="Try adjusting your search or role filter."
          />
        ) : (
          <Table columns={columns} data={members} onRowClick={openMemberDetails} />
        )}
      </Card>

      <Modal
        isOpen={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title={selectedMember ? `${selectedMember.name} — Assigned Incidents` : 'Member Details'}
        maxWidth="max-w-xl"
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#FAF7F2] border border-[#E8E2D6] rounded-2xl p-4">
              <div>
                <p className="text-sm font-semibold text-[#141414]">{selectedMember.name}</p>
                <p className="text-xs text-[#6B6B6B]">{selectedMember.email}</p>
              </div>
              <RoleBadge role={selectedMember.role} />
            </div>

            {detailLoading ? (
              <PageLoader message="Loading assigned incidents..." />
            ) : memberIncidents.length === 0 ? (
              <p className="text-xs text-[#6B6B6B] text-center py-6">
                No incidents currently assigned to this member.
              </p>
            ) : (
              <div className="space-y-2.5">
                {memberIncidents.map((inc) => (
                  <div
                    key={inc._id}
                    onClick={() => {
                      setSelectedMember(null);
                      navigate(`/incidents/${inc._id}`);
                    }}
                    className="p-3.5 bg-[#FAF7F2] border border-[#E8E2D6] hover:border-[#141414] rounded-2xl flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#8E8E93]">{shortId(inc._id)}</p>
                      <p className="text-sm font-semibold text-[#141414] truncate">{inc.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <SeverityBadge severity={inc.severity} />
                      <StatusBadge status={inc.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
