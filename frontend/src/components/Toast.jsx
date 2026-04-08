import { cn } from '../utils/cn';

function Toast({ message, variant = 'info' }) {
  const tones = {
    info: 'border-medical-100 bg-medical-50 text-medical-700',
    success: 'border-emerald-100 bg-emerald-50 text-emerald-700',
    error: 'border-rose-100 bg-rose-50 text-rose-700'
  };

  if (!message) {
    return null;
  }

  return (
    <div className={cn('rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm', tones[variant])}>
      {message}
    </div>
  );
}

export default Toast;
