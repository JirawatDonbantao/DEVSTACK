export function PageIntro({ eyebrow, title, description, children }) {
  return (
    <header className="border-b border-border pb-8">
      {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p> : null}
      <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-3xl"><h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{description}</p></div>
        {children ? <div className="shrink-0">{children}</div> : null}
      </div>
    </header>
  );
}
