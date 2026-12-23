import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  AlertOctagon,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Server,
  Plus,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { dashboardService, teamService } from '../services/teamService';
import { serviceService } from '../services/serviceService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { PageLoader, ErrorState } from '../components/common/Loader';
import IncidentFormModal from '../components/incidents/IncidentFormModal';
import { formatDate, formatRelativeTime, shortId } from '../utils/formatters';

const MiniTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[#1A1918] text-[#F4F1EA] rounded-xl px-3 py-1.5 text-[11px] shadow-lg">
      {label && <p className="font-semibold mb-0.5">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx}>
          {entry.name}: <span className="font-bold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [days, setDays] = useState('14');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [services, setServices] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [calDate, setCalDate] = useState(() => new Date());

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, analyticsRes, recentRes, svcRes, teamRes] = await Promise.all([
        dashboardService.getStats({ days }),
        dashboardService.getAnalytics({ days: days === 'all' ? '90' : days }),
        dashboardService.getRecentIncidents({ limit: 4 }),
        serviceService.getAll(),
        teamService.getAll(),
      ]);
      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data);
      const recent = recentRes.data.incidents || [];
      setRecentIncidents(recent);
      setSelectedIncident((prev) => prev || recent[0] || null);
      setServices(svcRes.data.services || []);
      setMembers(teamRes.data.members || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data'));
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) return <PageLoader message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const monthLabel = calDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const calendarCells = [];
  for (let i = 0; i < startOffset; i += 1) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) calendarCells.push(d);

  const severityData = analytics?.bySeverity || [];
  const trendsData = analytics?.trends || [];
  const byStatus = analytics?.byStatus || [];
  const statusCount = (key) => byStatus.find((s) => s.key === key)?.value ?? 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Main Architectural Grid (8 cols) */}
      <div className="xl:col-span-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-1">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
              OPERATIONS OVERVIEW
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1918]">
              {greeting}, {user?.name?.split(' ')[0] || 'Engineer'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6A63]">
              {stats?.activeIncidents ?? 0} active incident
              {stats?.activeIncidents === 1 ? '' : 's'} and {stats?.operationalServices ?? 0}{' '}
              operational service{stats?.operationalServices === 1 ? '' : 's'} monitored today.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/incidents')}
            className="text-xs font-semibold text-[#1A1918] hover:underline shrink-0 cursor-pointer"
          >
            Show all ...
          </button>
        </div>

        {/* Row 1: Incidents & Trends Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Incidents by Severity */}
          <div
            onClick={() => navigate('/incidents')}
            className="md:col-span-5 bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-5 text-[#1A1918] cursor-pointer hover:border-[#1A1918] transition"
          >
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
              Incidents by severity
            </h2>
            <div className="flex items-center gap-4 mt-2.5">
              <div>
                <p className="text-base font-bold">{stats?.totalIncidents ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">TOTAL</p>
              </div>
              <div>
                <p className="text-base font-bold">{stats?.criticalIncidents ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">CRITICAL</p>
              </div>
              <div>
                <p className="text-base font-bold">{stats?.openIncidents ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">OPEN</p>
              </div>
            </div>

            <div className="h-28 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6E6A63', fontSize: 10 }}
                  />
                  <Tooltip content={<MiniTooltip />} cursor={{ fill: 'rgba(26,25,24,0.05)' }} />
                  <Bar dataKey="value" name="Count" radius={[5, 5, 0, 0]} maxBarSize={20}>
                    {severityData.map((entry, idx) => (
                      <Cell
                        key={entry.key}
                        fill={idx === 0 ? '#1A1918' : idx === 1 ? '#4A4742' : '#B5AEA2'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Incident Trends */}
          <div className="md:col-span-7 bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-5 text-[#1A1918]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                  Incident trends
                </h2>
                <div className="flex items-center gap-5 mt-2.5">
                  <div>
                    <p className="text-base font-bold">{stats?.totalIncidents ?? 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">PERIOD</p>
                  </div>
                  <div>
                    <p className="text-base font-bold">{stats?.resolvedIncidents ?? 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">RESOLVED</p>
                  </div>
                  <div>
                    <p className="text-base font-bold">{stats?.activeIncidents ?? 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">ACTIVE</p>
                  </div>
                </div>
              </div>

              <select
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="bg-[#F4F1EA] border border-[#D6D0C4] rounded-full px-3 py-1 text-[11px] font-medium text-[#1A1918] focus:outline-none cursor-pointer"
              >
                <option value="7">7d</option>
                <option value="14">14d</option>
                <option value="30">30d</option>
                <option value="all">All</option>
              </select>
            </div>

            <div className="h-28 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendsData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6E6A63', fontSize: 10 }}
                    interval="preserveStartEnd"
                  />
                  <Tooltip content={<MiniTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Reported"
                    stroke="#1A1918"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#1A1918' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#8A847C"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Service Health & Workflow Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => navigate('/services')}
            className="bg-[#EAE5DC]/70 border border-[#D6D0C4] rounded-2xl p-5 text-[#1A1918] cursor-pointer hover:border-[#1A1918] transition"
          >
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
              Service health
            </h2>
            <div className="flex items-center gap-6 mt-3">
              <div>
                <p className="text-lg font-bold">{stats?.operationalServices ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">OPERATIONAL</p>
              </div>
              <div>
                <p className="text-lg font-bold">{stats?.degradedServices ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">DEGRADED</p>
              </div>
              <div>
                <p className="text-lg font-bold">{stats?.downServices ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">DOWN</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => navigate('/incidents')}
            className="bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-5 text-[#1A1918] cursor-pointer hover:border-[#1A1918] transition"
          >
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
              Workflow status
            </h2>
            <div className="flex items-center gap-6 mt-3">
              <div>
                <p className="text-lg font-bold">{statusCount('open')}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">OPEN</p>
              </div>
              <div>
                <p className="text-lg font-bold">{statusCount('investigating')}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">INVESTIGATING</p>
              </div>
              <div>
                <p className="text-lg font-bold">{statusCount('resolved')}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">RESOLVED</p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Recent Incidents List + Charcoal/Sand Incident Details Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                Recent incidents
              </h2>
              <button
                type="button"
                onClick={() => navigate('/incidents')}
                className="bg-[#1A1918] text-[#F4F1EA] text-[11px] font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                All ({stats?.totalIncidents ?? 0})
              </button>
            </div>

            {recentIncidents.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-6 text-center text-xs text-[#6E6A63]">
                No incidents reported yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentIncidents.map((inc) => {
                  const isSelected = selectedIncident?._id === inc._id;
                  return (
                    <div
                      key={inc._id}
                      onClick={() => setSelectedIncident(inc)}
                      className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#FAF8F4] border-[#1A1918]'
                          : 'bg-[#FAF8F4]/80 border-[#D6D0C4] hover:border-[#8A847C]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#EAE5DC] flex items-center justify-center shrink-0">
                          <AlertOctagon className="w-4 h-4 text-[#1A1918]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1A1918] truncate">
                            {inc.title}
                          </p>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {inc.service?.name || 'Service'} · {inc.assignedTo?.name || 'Unassigned'}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium capitalize shrink-0 bg-[#EAE5DC] text-[#1A1918]">
                        {inc.severity}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Incident Details Card */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                Incident details
              </h2>
            </div>

            {selectedIncident ? (
              <div className="flex-1 bg-[#1A1918] rounded-2xl p-5 text-[#F4F1EA] flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug">{selectedIncident.title}</h3>
                      <p className="text-[11px] text-[#9E978B] mt-0.5">
                        {selectedIncident.service?.name || 'Unknown service'} ·{' '}
                        {formatDate(selectedIncident.createdAt)}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-mono font-semibold shrink-0">
                      {shortId(selectedIncident._id)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-medium capitalize">
                      {selectedIncident.severity}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-medium capitalize">
                      {selectedIncident.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-medium">
                      {selectedIncident.assignedTo?.name || 'Unassigned'}
                    </span>
                  </div>

                  <p className="text-xs text-[#C9C2B6] line-clamp-3 leading-relaxed pt-1 border-t border-white/10">
                    {selectedIncident.description}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => navigate(`/incidents/${selectedIncident._id}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F4F1EA] text-[#1A1918] text-xs font-semibold hover:bg-[#EAE5DC] transition cursor-pointer"
                  >
                    Open full details
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-6 flex items-center justify-center text-xs text-[#6E6A63]">
                Select an incident to preview details
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar Column: Calendar + Service Timeline (4 cols) */}
      <div className="xl:col-span-4 bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCalDate(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-full hover:bg-[#EAE5DC] text-[#1A1918] cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 py-1 rounded-full bg-[#EAE5DC] text-xs font-semibold text-[#1A1918]">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => setCalDate(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-full hover:bg-[#EAE5DC] text-[#1A1918] cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center text-xs">
          {['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].map((day) => (
            <span key={day} className="text-[10px] font-semibold text-[#8A847C]">
              {day}
            </span>
          ))}
          {calendarCells.map((day, idx) => {
            const isToday = isCurrentMonth && day === today.getDate();
            return (
              <div key={idx} className="flex items-center justify-center h-7">
                {day ? (
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
                      isToday
                        ? 'bg-[#1A1918] font-bold text-[#F4F1EA]'
                        : 'text-[#1A1918] hover:bg-[#EAE5DC]'
                    }`}
                  >
                    {day}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#1A1918] hover:bg-[#33312E] text-[#F4F1EA] text-xs font-medium transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Report incident
          </button>
          <button
            type="button"
            onClick={fetchDashboard}
            title="Refresh dashboard"
            className="w-9 h-9 rounded-full border border-[#D6D0C4] flex items-center justify-center text-[#1A1918] hover:bg-[#EAE5DC] transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#D6D0C4]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
              Service timeline
            </h3>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="px-3 py-1 rounded-full bg-[#1A1918] text-[#F4F1EA] text-[11px] font-medium cursor-pointer"
            >
              All ({analytics?.serviceHealth?.length || 0})
            </button>
          </div>

          <div className="space-y-2.5">
            {(analytics?.serviceHealth || []).slice(0, 4).map((svc) => (
              <div
                key={svc._id}
                onClick={() => navigate('/services')}
                className="p-3 rounded-2xl border border-[#D6D0C4] bg-[#F4F1EA] flex items-center gap-3 cursor-pointer hover:border-[#1A1918] transition"
              >
                <div className="w-8 h-8 rounded-full bg-[#FAF8F4] border border-[#D6D0C4] flex items-center justify-center shrink-0">
                  <Server className="w-3.5 h-3.5 text-[#1A1918]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1A1918] truncate">{svc.name}</p>
                  <p className="text-[11px] text-[#6E6A63] capitalize flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {svc.status} · {svc.activeIncidents} active
                  </p>
                </div>
                <span className="text-[10px] text-[#8A847C] shrink-0">
                  {formatRelativeTime(svc.updatedAt)}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/incidents')}
            className="w-full py-2.5 px-4 rounded-full bg-[#1A1918] hover:bg-[#33312E] text-[#F4F1EA] text-xs font-medium transition cursor-pointer"
          >
            View all incidents
          </button>
        </div>
      </div>

      <IncidentFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchDashboard}
        services={services}
        members={members}
      />
    </div>
  );
}
