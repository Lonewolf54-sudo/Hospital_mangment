function MetricCard({ label, value, tone = 'blue', helper }) {
  const tones = {
    blue: 'from-medical-500 to-medical-700',
    green: 'from-emerald-500 to-emerald-700',
    slate: 'from-slate-700 to-slate-900'
  };

  return (
    <div className={`rounded-3xl bg-gradient-to-br ${tones[tone]} p-5 text-white shadow-soft`}>
      <p className="text-sm text-white/80">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      {helper && <p className="mt-2 text-sm text-white/80">{helper}</p>}
    </div>
  );
}

export default MetricCard;
