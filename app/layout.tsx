import type { Metadata, Viewport } from "next";
import { Sora, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL, WHATSAPP_NUMBER } from "@/lib/constants";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Creare Site-uri și Automatizări pentru Firme | AiWANT",
    template: "%s | AiWANT",
  },
  description:
    "Creăm site-uri de prezentare și magazine online pentru firme din România, cu automatizări incluse — formulare, facturare, programări. Cod sursă predat integral.",
  openGraph: {
    title: "Creare Site-uri și Automatizări pentru Firme | AiWANT",
    description:
      "Creăm site-uri de prezentare și magazine online pentru firme din România, cu automatizări incluse — formulare, facturare, programări. Cod sursă predat integral.",
    siteName: "AiWANT",
    locale: "ro_RO",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0E1D33",
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "AiWANT",
      legalName: "Vendor Comp SRL",
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo.png`,
      email: "aiwant.automation@gmail.com",
      telephone: `+${WHATSAPP_NUMBER}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Constanța",
        addressCountry: "RO",
      },
      // Not verified this session — confirm these accounts exist before relying on them.
      sameAs: [
        "https://www.linkedin.com/company/aiwant",
        "https://github.com/aiwant-ro",
        "https://www.instagram.com/aiwant.ro",
        "https://www.tiktok.com/@aiwant.ro",
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: "AiWANT",
      url: SITE_URL,
      image: `${SITE_URL}/images/logo.png`,
      telephone: `+${WHATSAPP_NUMBER}`,
      email: "aiwant.automation@gmail.com",
      areaServed: "RO",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Constanța",
        addressCountry: "RO",
      },
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={`${sora.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-RGB8SS3R8X"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-RGB8SS3R8X');
            `,
          }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
