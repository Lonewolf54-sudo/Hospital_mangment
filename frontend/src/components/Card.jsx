import { cn } from '../utils/cn';

function Card({ title, subtitle, action, className, children, ...props }) {
  return (
    <section className={cn('glass-panel p-6', className)} {...props}>
      {(title || subtitle || action) && (
        <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {title && <h2 className="section-title">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export default Card;
