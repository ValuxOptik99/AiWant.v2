import type { Metadata } from "next";
import { LegalPageShell, LH2, LP, LA } from "@/components/LegalPageShell";
import {
  APP_NAME,
  OPERATOR,
  OPERATOR_CUI,
  OPERATOR_LOCATION,
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LINKS,
} from "@/lib/legal";

export const dynamic = "force-static";

const TITLE = `${APP_NAME} – Terms of Service`;
const DESCRIPTION =
  "Terms of Service for UpScale Network, an internal single-operator tool by SC Vendor Comp SRL (aiwant.ro) that publishes videos to the operator's own YouTube channel.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/terms",
    siteName: "AiWANT",
    locale: "en_US",
    type: "article",
  },
};

const mail = `mailto:${LEGAL_CONTACT_EMAIL}`;

export default function TermsPage() {
  return (
    <LegalPageShell title={TITLE} updated={LEGAL_LAST_UPDATED}>
      <LH2 id="what">1. What the tool is</LH2>
      <LP>
        {APP_NAME} is an internal tool operated by {OPERATOR} (brand aiwant.ro), CUI {OPERATOR_CUI},{" "}
        {OPERATOR_LOCATION}. It publishes short animated videos made by the operator to the
        operator&rsquo;s own YouTube channel, using YouTube API Services.
      </LP>

      <LH2 id="use">2. Operator&rsquo;s own use</LH2>
      <LP>
        {APP_NAME} is for the operator&rsquo;s own use only. It is not offered to the public, has no
        other users, shows no ads and does not sell anything.
      </LP>

      <LH2 id="youtube">3. YouTube Terms of Service</LH2>
      <LP>
        Use of YouTube features through {APP_NAME} is also governed by the YouTube Terms of Service:{" "}
        <LA href={LINKS.youtubeTerms} />. How information is handled is described in our{" "}
        <LA href="/privacy">Privacy Policy</LA>.
      </LP>

      <LH2 id="warranty">4. No warranty</LH2>
      <LP>
        {APP_NAME} is provided &ldquo;as is&rdquo;, without warranty of any kind, express or implied.
      </LP>

      <LH2 id="law">5. Governing law</LH2>
      <LP>These terms are governed by the laws of Romania.</LP>

      <LH2 id="contact">6. Contact</LH2>
      <LP>
        {OPERATOR} (aiwant.ro), {OPERATOR_LOCATION}.
        <br />
        Email: <LA href={mail}>{LEGAL_CONTACT_EMAIL}</LA>
      </LP>
    </LegalPageShell>
  );
}
