// Server-safe layout shell shared by /portal and /admin.
// Root becomes a column on mobile (stacks the sticky top bar above <main>)
// and a row on desktop (sidebar beside <main>), fixing the old flex-row-only
// layout that pushed content to the right of the mobile top bar.
export default function DashboardShell({
  nav,
  children,
}: {
  nav: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row min-h-dvh" style={{ background: "var(--color-surface)" }}>
      {nav}
      <main className="flex-1 min-w-0 px-4 pt-5 sm:px-6 md:p-8 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8">
        {children}
      </main>
    </div>
  );
}
