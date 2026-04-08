import { cn } from '../utils/cn';

function Input({
  label,
  error,
  className,
  as = 'input',
  children,
  ...props
}) {
  const Element = as;

  return (
    <label className="block space-y-2">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <Element
        className={cn(
          'w-full rounded-2xl border bg-white px-4 py-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:ring-4',
          error
            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
            : 'border-slate-200 focus:border-medical-400 focus:ring-medical-100',
          className
        )}
        {...props}
      >
        {children}
      </Element>
      {error && <span className="text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

export default Input;
