export function PageShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-3 pt-10 pb-16 sm:px-5 sm:pt-14">
      <header className="mb-6 border-b border-black/15 pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-700">
          {intro}
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-balance text-black sm:text-5xl">
          {title}
        </h1>
      </header>
      <div className="divide-y divide-black/10 rounded-2xl border border-black/15 bg-white px-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:px-8">
        {children}
      </div>
    </div>
  );
}

export function Row({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-3 py-7 sm:grid-cols-[220px_1fr] sm:gap-10">
      <h2 className="text-base font-extrabold text-black">{title}</h2>
      <div className="max-w-prose space-y-3 leading-relaxed text-neutral-700">
        {children}
      </div>
    </section>
  );
}
