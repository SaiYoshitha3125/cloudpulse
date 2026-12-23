import { Card, CardContent } from '../common/Card';

const accentStyles = {
  purple: 'bg-[#8B5CF6]/15 text-[#A78BFA] border-[#8B5CF6]/30',
  indigo: 'bg-[#6366F1]/15 text-[#818CF8] border-[#6366F1]/30',
  red: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
  amber: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
  green: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
};

export default function StatCard({ title, value, icon: Icon, accent = 'purple', subtitle, onClick }) {
  return (
    <Card onClick={onClick} className="hover:bg-[#131C2E] transition-colors">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#94A3B8]">{title}</p>
            <p className="text-2xl font-bold text-[#F8FAFC] tracking-tight">{value ?? 0}</p>
            {subtitle && <p className="text-[11px] text-[#64748B]">{subtitle}</p>}
          </div>
          {Icon && (
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                accentStyles[accent] || accentStyles.purple
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
