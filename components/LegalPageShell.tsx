// Shell for the English legal pages (/privacy, /terms) required for the
// "UpScale Network" Google OAuth app review. Server component, statically
// rendered, no auth, no client-side gating — Google's reviewers must be able
// to read the full text from the first HTML response.

import ServiceNavbar from "@/components/ServiceNavbar";
import Footer from "@/components/Footer";

export function LegalPageShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <ServiceNavbar />

      <section
        className="pt-32 pb-12 md:pt-40 md:pb-16"
        style={{ background: "var(--color-midnight)" }}
      >
        <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 760 }}>
          <h1
            lang="en"
            className="text-3xl sm:text-4xl font-black mb-4"
            style={{
              color: "var(--color-text-on-dark)",
              fontFamily: "var(--font-display)",
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
          <p lang="en" className="text-sm" style={{ color: "var(--color-gold)" }}>
            Last updated: {updated}
          </p>
        </div>
      </section>

      <main style={{ background: "var(--color-surface)" }}>
        <article
          lang="en"
          className="mx-auto px-4 sm:px-6 py-12 md:py-16"
          style={{ maxWidth: 760 }}
        >
          {children}
        </article>
      </main>

      <Footer />
    </>
  );
}

export function LH2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="text-xl sm:text-2xl font-bold mt-10 mb-4 first:mt-0 scroll-mt-28"
      style={{ color: "var(--color-midnight)", fontFamily: "var(--font-display)" }}
    >
      {children}
    </h2>
  );
}

export function LP({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-base sm:text-[17px] leading-relaxed mb-4" style={{ color: "var(--color-text-primary)" }}>
      {children}
    </p>
  );
}

export function LList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mb-5 space-y-2 pl-5 list-disc marker:text-[#D4A843]">
      {items.map((item, i) => (
        <li
          key={i}
          className="text-base sm:text-[17px] leading-relaxed pl-1"
          style={{ color: "var(--color-text-primary)" }}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function LA({ href, children }: { href: string; children?: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="underline underline-offset-2 break-words font-medium hover:opacity-75"
      style={{ color: "var(--color-navy)" }}
    >
      {children ?? href}
    </a>
  );
}

export function LCallout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="p-5 rounded-xl mb-5 text-base sm:text-[17px] leading-relaxed"
      style={{
        background: "var(--color-surface-warm)",
        borderLeft: "3px solid var(--color-gold)",
        color: "var(--color-text-primary)",
      }}
    >
      {children}
    </div>
  );
}
