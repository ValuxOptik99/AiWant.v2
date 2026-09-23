export default function ListCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl p-4 ${className}`}
      style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
    >
      {children}
    </div>
  );
}
