export type LandingFeature = {
  title: string;
  body: string;
  detail: string;
};

const icons = ['auto_awesome', 'fact_check', 'link', 'bar_chart', 'picture_as_pdf'] as const;

export default function LandingFeatures({
  eyebrow,
  title,
  body,
  items,
}: {
  eyebrow: string;
  title: string;
  body: string;
  items: LandingFeature[];
}) {
  return (
    <section
      id="fitur"
      className="mx-auto max-w-container-max scroll-mt-24 px-margin-mobile py-16 md:px-8 lg:py-24"
    >
      <div className="mb-9 max-w-3xl">
        <p className="mb-3 text-caption font-semibold uppercase tracking-widest text-brand-sage">
          {eyebrow}
        </p>
        <h2 className="font-display-lg text-display-lg text-brand-accent">{title}</h2>
        <p className="mt-4 text-body-lead text-brand-ink-muted">{body}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <article
            key={index}
            className={`min-w-0 rounded-2xl border p-6 sm:p-7 ${index === 0 ? 'border-brand-accent bg-brand-accent text-white lg:col-span-2' : 'border-brand-line bg-brand-surface-raised text-brand-ink'}`}
          >
            <span
              className={`material-symbols-outlined mb-4 text-[30px] ${index === 0 ? 'text-brand-moss' : 'text-brand-sage'}`}
              aria-hidden="true"
            >
              {icons[index]}
            </span>
            <h3 className="font-h3 text-h3 font-semibold">{item.title}</h3>
            <p
              className={`mt-2 max-w-xl text-body-sm ${index === 0 ? 'text-white/90' : 'text-brand-ink-muted'}`}
            >
              {item.body}
            </p>
            <div className="mt-6 rounded-xl border border-brand-line bg-white p-4 text-brand-accent">
              <div className="flex items-center gap-3 text-body-sm font-semibold">
                <span
                  className="material-symbols-outlined shrink-0 text-brand-sage"
                  aria-hidden="true"
                >
                  {icons[index]}
                </span>
                <span className="min-w-0 break-words">{item.detail}</span>
              </div>
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((key) => (
                  <span
                    key={key}
                    className={`h-1.5 flex-1 rounded-full ${key === 0 ? 'bg-brand-sage' : 'bg-brand-line'}`}
                  />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
