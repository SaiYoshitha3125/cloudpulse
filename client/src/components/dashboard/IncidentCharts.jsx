import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../common/Card';

const SEVERITY_COLORS = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#38BDF8',
};

const STATUS_COLORS = {
  open: '#EF4444',
  investigating: '#F59E0B',
  resolved: '#22C55E',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[#0D1322] border border-[#263248] rounded-lg px-3 py-2 text-xs shadow-xl">
      {label && <p className="font-semibold text-[#F8FAFC] mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-[#94A3B8]">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill }}
          />
          <span>{entry.name}:</span>
          <span className="font-semibold text-[#F8FAFC]">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function IncidentCharts({ trends = [], bySeverity = [], byStatus = [] }) {
  const hasSeverityData = bySeverity.some((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Trends Line Chart */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Incident Trends Over Time</CardTitle>
          <span className="text-xs text-[#94A3B8]">Total vs Resolved</span>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="label"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Reported"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#8B5CF6' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#22C55E"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#22C55E' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Severity Donut Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Incidents by Severity</CardTitle>
        </CardHeader>
        <CardContent>
          {!hasSeverityData ? (
            <div className="h-64 flex items-center justify-center text-xs text-[#94A3B8]">
              No incident data in selected range
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={bySeverity.filter((d) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {bySeverity
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.key} fill={SEVERITY_COLORS[entry.key] || '#8B5CF6'} />
                      ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Bar Chart */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Incidents by Status</CardTitle>
          <span className="text-xs text-[#94A3B8]">Current workflow breakdown</span>
        </CardHeader>
        <CardContent>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byStatus} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#172033', opacity: 0.5 }} />
                <Bar dataKey="value" name="Incidents" radius={[6, 6, 0, 0]} maxBarSize={64}>
                  {byStatus.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#6366F1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
