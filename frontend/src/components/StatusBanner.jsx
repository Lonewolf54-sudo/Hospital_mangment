function StatusBanner({ loading, error, success }) {
  if (loading) {
    return <div className="rounded-2xl border border-medical-100 bg-medical-50 px-4 py-3 text-sm font-medium text-medical-700">Loading...</div>;
  }

  if (error) {
    return <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>;
  }

  if (success) {
    return <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{success}</div>;
  }

  return null;
}

export default StatusBanner;
