import { isValidElement } from 'react';

function formatCell(value) {
  if (value === null || value === undefined) {
    return '-';
  }

  if (isValidElement(value)) {
    return value;
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

function DataTable({ title, columns, rows }) {
  return (
    <section className="glass-panel p-6">
      <h2 className="section-title">{title}</h2>
      {rows?.length ? (
        <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-100/80 text-left text-xs uppercase tracking-wide text-slate-500">
                {columns.map((column) => (
                  <th key={column.key} className="px-4 py-3 font-semibold">{column.header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((row, index) => (
                <tr key={row.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 text-slate-700 transition hover:bg-medical-50/40">
                      {formatCell(column.render ? column.render(row) : row[column.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">No data available.</p>
      )}
    </section>
  );
}

export default DataTable;
