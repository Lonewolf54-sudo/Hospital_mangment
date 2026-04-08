function JsonViewer({ title, data }) {
  return (
    <section className="glass-panel p-6">
      <h2 className="section-title">{title}</h2>
      <pre className="mt-4 overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs text-slate-100">
        {JSON.stringify(data, null, 2)}
      </pre>
    </section>
  );
}

export default JsonViewer;
