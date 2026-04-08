import { cn } from '../utils/cn';

const badgeMap = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  completed: 'bg-sky-50 text-sky-700 border-sky-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unpaid: 'bg-slate-100 text-slate-700 border-slate-200'
};

function Badge({ children, tone, className }) {
  const value = String(tone || children || '').toLowerCase();

  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize',
        badgeMap[value] || 'bg-slate-100 text-slate-700 border-slate-200',
        className
      )}
    >
      {children}
    </span>
  );
}

export default Badge;
