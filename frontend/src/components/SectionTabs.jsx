import { cn } from '../utils/cn';

function SectionTabs({ items, active, onChange }) {
  const handleClick = (value) => {
    onChange(value);

    if (typeof document !== 'undefined') {
      const element = document.getElementById(value);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <div className="flex flex-wrap gap-2 rounded-2xl bg-white/70 p-2 shadow-sm ring-1 ring-slate-200/70">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => handleClick(item.value)}
          className={cn(
            'rounded-2xl px-4 py-2 text-sm font-medium transition',
            active === item.value
              ? 'bg-medical-500 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default SectionTabs;
