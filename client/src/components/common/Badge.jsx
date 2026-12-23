const severityStyles = {
  critical: 'bg-[#1A1918] text-[#F4F1EA] border-[#1A1918]',
  high: 'bg-[#4A4742] text-[#F4F1EA] border-[#4A4742]',
  medium: 'bg-[#DED8CC] text-[#1A1918] border-[#C9C2B6]',
  low: 'bg-[#FAF8F4] text-[#6E6A63] border-[#D6D0C4]',
};

const statusStyles = {
  open: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  investigating: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  resolved: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
};

const serviceStatusStyles = {
  operational: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
  degraded: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  down: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
};

const serviceDots = {
  operational: 'bg-[#16A34A]',
  degraded: 'bg-[#D97706]',
  down: 'bg-[#DC2626]',
};

const roleStyles = {
  admin: 'bg-[#1A1918] text-[#F4F1EA] border-[#1A1918]',
  engineer: 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]',
};

const envStyles = {
  production: 'bg-[#1A1918]/10 text-[#1A1918] border-[#D6D0C4]',
  staging: 'bg-[#EAE5DC] text-[#4A4742] border-[#D6D0C4]',
  development: 'bg-[#FAF8F4] text-[#6E6A63] border-[#D6D0C4]',
};

const formatLabel = (val) => (val ? val.charAt(0).toUpperCase() + val.slice(1) : '—');

export function SeverityBadge({ severity }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        severityStyles[severity] || 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]'
      }`}
    >
      {formatLabel(severity)}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        statusStyles[status] || 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]'
      }`}
    >
      {formatLabel(status)}
    </span>
  );
}

export function ServiceStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        serviceStatusStyles[status] || 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${serviceDots[status] || 'bg-gray-400'}`} />
      {formatLabel(status)}
    </span>
  );
}

export function RoleBadge({ role }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        roleStyles[role] || 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]'
      }`}
    >
      {formatLabel(role)}
    </span>
  );
}

export function EnvironmentBadge({ environment }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
        envStyles[environment] || 'bg-[#EAE5DC] text-[#1A1918] border-[#D6D0C4]'
      }`}
    >
      {formatLabel(environment)}
    </span>
  );
}
