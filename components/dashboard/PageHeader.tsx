export default function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1
          className="text-xl md:text-2xl font-bold"
          style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}
        >
          {title}
        </h1>
        {subtitle && <p className="text-sm mt-1" style={{ color: "var(--color-text-secondary)" }}>{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
