import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MessageSquare,
  Send,
  Trash2,
  Edit2,
  CheckCircle2,
  Activity as ActivityIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { incidentService } from '../services/incidentService';
import { serviceService } from '../services/serviceService';
import { teamService } from '../services/teamService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/common/Card';
import { SeverityBadge, StatusBadge, RoleBadge } from '../components/common/Badge';
import { PageLoader, ErrorState } from '../components/common/Loader';
import IncidentFormModal from '../components/incidents/IncidentFormModal';
import { formatDateTime, formatRelativeTime, shortId, getInitials } from '../utils/formatters';

export default function IncidentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [incident, setIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [comments, setComments] = useState([]);
  const [services, setServices] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [incRes, svcRes, teamRes] = await Promise.all([
        incidentService.getById(id),
        serviceService.getAll(),
        teamService.getAll(),
      ]);
      setIncident(incRes.data.incident);
      setActivities(incRes.data.activities || []);
      setComments(incRes.data.comments || []);
      setServices(svcRes.data.services || []);
      setMembers(teamRes.data.members || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load incident details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  if (loading) return <PageLoader message="Loading incident details..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDetails} />;
  if (!incident) return <ErrorState message="Incident not found" onRetry={() => navigate('/incidents')} />;

  const uid = user?.id || user?._id;
  const canModify =
    isAdmin || incident.createdBy?._id === uid || incident.assignedTo?._id === uid;

  const handleStatusChange = async (newStatus) => {
    if (newStatus === incident.status) return;
    setUpdatingStatus(true);
    try {
      await incidentService.updateStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignChange = async (e) => {
    const assignedTo = e.target.value || null;
    try {
      await incidentService.assign(id, assignedTo);
      toast.success('Incident assignment updated');
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to assign engineer'));
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }
    setPostingComment(true);
    try {
      await incidentService.addComment(id, commentText.trim());
      setCommentText('');
      toast.success('Comment added');
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to post comment'));
    } finally {
      setPostingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await incidentService.remove(id);
      toast.success('Incident deleted');
      navigate('/incidents');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete incident'));
    }
  };

  return (
    <div className="space-y-6 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" size="sm" onClick={() => navigate('/incidents')}>
          <ArrowLeft className="w-4 h-4" />
          Back to Incidents
        </Button>

        <div className="flex items-center gap-2">
          {canModify && (
            <Button variant="secondary" size="sm" onClick={() => setEditModalOpen(true)}>
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </Button>
          )}
          {isAdmin && (
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#1A1918] rounded-2xl p-6 text-[#F4F1EA] space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-white/10 font-semibold text-[#F4F1EA] whitespace-nowrap">
                {shortId(incident._id)}
              </span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[#F4F1EA]">{incident.title}</h1>
            <p className="text-sm text-[#C9C2B6] whitespace-pre-wrap leading-relaxed">
              {incident.description}
            </p>
          </div>

          {/* Comments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#141414]" />
                Team Discussion ({comments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {comments.length === 0 ? (
                <p className="text-xs text-[#6B6B6B] text-center py-4">
                  No comments yet. Start the investigation discussion below.
                </p>
              ) : (
                <div className="space-y-3">
                  {comments.map((c) => (
                    <div
                      key={c._id}
                      className="bg-[#FAF7F2] border border-[#E8E2D6] rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#EAE5DC] border border-[#D6D0C4] flex items-center justify-center text-[11px] font-bold text-[#1A1918]">
                            {getInitials(c.user?.name)}
                          </div>
                          <span className="text-xs font-semibold text-[#141414]">
                            {c.user?.name || 'Unknown'}
                          </span>
                          {c.user?.role && <RoleBadge role={c.user.role} />}
                        </div>
                        <span className="text-[11px] text-[#8E8E93]">
                          {formatRelativeTime(c.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-[#141414] whitespace-pre-wrap pl-9">{c.message}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="space-y-3 pt-2 border-t border-[#E8E2D6]">
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add an update, root cause note, or handoff message..."
                  className="w-full bg-[#FAF7F2] border border-[#E8E2D6] rounded-2xl px-4 py-3 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414]"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" loading={postingComment}>
                    <Send className="w-3.5 h-3.5" />
                    Post Comment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Metadata & Timeline Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Incident Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {canModify && (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#6B6B6B]">Workflow Status</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['open', 'investigating', 'resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => handleStatusChange(st)}
                        className={`px-2.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer capitalize ${
                          incident.status === st
                            ? 'bg-[#141414] border-[#141414] text-white'
                            : 'bg-[#FAF7F2] border-[#E8E2D6] text-[#6B6B6B] hover:text-[#141414]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#6B6B6B]">Assigned Engineer</label>
                {isAdmin ? (
                  <select
                    value={incident.assignedTo?._id || ''}
                    onChange={handleAssignChange}
                    className="w-full bg-[#FAF7F2] border border-[#E8E2D6] rounded-full px-3.5 py-2 text-sm text-[#141414] focus:outline-none focus:border-[#141414]"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.role})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm font-medium text-[#141414]">
                    {incident.assignedTo?.name || 'Unassigned'}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8E2D6] space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B6B6B]">Service</span>
                  <span className="font-semibold text-[#141414]">
                    {incident.service?.name || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6B6B]">Reporter</span>
                  <span className="font-semibold text-[#141414]">
                    {incident.createdBy?.name || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6B6B]">Created</span>
                  <span className="text-[#141414]">{formatDateTime(incident.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6B6B]">Last Updated</span>
                  <span className="text-[#141414]">{formatDateTime(incident.updatedAt)}</span>
                </div>
                {incident.resolvedAt && (
                  <div className="flex justify-between text-[#15803D] font-medium">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                    <span>{formatDateTime(incident.resolvedAt)}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-[#141414]" />
                Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-xs text-[#6B6B6B]">No activity recorded.</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((act) => (
                    <div key={act._id} className="flex gap-3">
                      <div className="mt-1.5 w-2 h-2 rounded-full bg-[#F4BDE4] border border-[#141414] shrink-0" />
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-medium text-[#141414]">{act.description}</p>
                        <p className="text-[11px] text-[#8E8E93] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {act.user?.name || 'System'} · {formatRelativeTime(act.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <IncidentFormModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSuccess={fetchDetails}
        incident={incident}
        services={services}
        members={members}
      />
    </div>
  );
}
