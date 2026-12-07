import type { Metadata } from "next";
import { LegalPageShell, LH2, LP, LList, LA, LCallout } from "@/components/LegalPageShell";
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

const TITLE = `${APP_NAME} – Privacy Policy`;
const DESCRIPTION =
  "Privacy Policy for UpScale Network, an internal single-operator tool by SC Vendor Comp SRL (aiwant.ro) that uses YouTube API Services to upload videos to the operator's own YouTube channel.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/privacy",
    siteName: "AiWANT",
    locale: "en_US",
    type: "article",
  },
};

const SCOPES = [
  "https://www.googleapis.com/auth/youtube",
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.force-ssl",
  "https://www.googleapis.com/auth/youtubepartner",
  "https://www.googleapis.com/auth/youtubepartner-channel-audit",
];

const mail = `mailto:${LEGAL_CONTACT_EMAIL}`;

export default function PrivacyPage() {
  return (
    <LegalPageShell title={TITLE} updated={LEGAL_LAST_UPDATED}>
      <LH2 id="overview">1. Who we are and what this policy covers</LH2>
      <LP>
        This Privacy Policy describes how {APP_NAME} (&ldquo;the app&rdquo;) accesses, uses, stores
        and shares information. The app is operated by {OPERATOR} (brand aiwant.ro), CUI{" "}
        {OPERATOR_CUI}, {OPERATOR_LOCATION} (&ldquo;the operator&rdquo;, &ldquo;we&rdquo;).
      </LP>
      <LP>
        {APP_NAME} is an internal, single-operator tool. It publishes short animated videos made by
        the operator to the operator&rsquo;s own YouTube channel. It is not offered to the public, has
        no other users, shows no ads and does not sell anything.
      </LP>

      <LH2 id="youtube-api-services">2. Use of YouTube API Services</LH2>
      <LCallout>
        {APP_NAME} uses YouTube API Services (the YouTube Data API), accessed through Google OAuth.
      </LCallout>
      <LP>
        By using {APP_NAME}, users agree to be bound by the YouTube Terms of Service:{" "}
        <LA href={LINKS.youtubeTerms} />.
      </LP>
      <LP>
        Information accessed through YouTube API Services is also subject to the Google Privacy
        Policy: <LA href={LINKS.googlePrivacy} />.
      </LP>

      <LH2 id="data-accessed">3. What data the app accesses and why</LH2>
      <LP>The app requests the following Google OAuth scopes:</LP>
      <LList
        items={SCOPES.map((scope) => (
          <code key={scope} className="text-sm sm:text-[15px] break-all">
            {scope}
          </code>
        ))}
      />
      <LP>
        These scopes are used only to upload videos and to set their title, description, tags and
        privacy status on the operator&rsquo;s own YouTube channel.
      </LP>
      <LP>The app accesses only:</LP>
      <LList
        items={[
          "the authorised channel's basic identifiers, so that videos are published to the correct channel;",
          "the videos the app uploads and their metadata (title, description, tags and privacy status).",
        ]}
      />
      <LP>
        The app does not read comments, subscribers, viewers&rsquo; data or any other user&rsquo;s
        data.
      </LP>

      <LH2 id="data-stored">4. How data is collected and stored</LH2>
      <LList
        items={[
          "The OAuth access and refresh tokens are stored encrypted in a self-hosted n8n instance on the operator's own computer.",
          "Video files and their metadata stay on that same computer.",
          "Nothing is stored on third-party servers apart from YouTube itself, where the uploaded videos are published.",
        ]}
      />

      <LH2 id="data-sharing">5. How data is shared</LH2>
      <LP>
        No data is sold, shared with or transferred to third parties. No data is used for
        advertising or for training AI models.
      </LP>

      <LH2 id="limited-use">6. Limited Use disclosure</LH2>
      <LCallout>
        {APP_NAME}&rsquo;s use and transfer of information received from Google APIs will adhere to
        the{" "}
        <LA href={LINKS.userDataPolicy}>Google API Services User Data Policy</LA>, including the
        Limited Use requirements.
      </LCallout>

      <LH2 id="revoke-access">7. How to revoke access</LH2>
      <LP>
        Access granted to {APP_NAME} can be revoked at any time from the Google Account security
        settings, under &ldquo;Third-party apps &amp; services&rdquo;:{" "}
        <LA href={LINKS.googlePermissions} />.
      </LP>
      <LP>
        Revoking access stops all access by the app to the YouTube account immediately; the stored
        tokens can no longer be used.
      </LP>

      <LH2 id="retention">8. Data retention and deletion</LH2>
      <LList
        items={[
          "OAuth tokens are kept until access is revoked.",
          "Local video files and metadata are deleted on request.",
          <>
            To request deletion, email <LA href={mail}>{LEGAL_CONTACT_EMAIL}</LA>.
          </>,
        ]}
      />

      <LH2 id="cookies">9. Cookies and tracking</LH2>
      <LP>{APP_NAME} itself sets no cookies and uses no tracking.</LP>
      <LP>
        Separately, the aiwant.ro website, where this policy is published, uses Google Analytics,
        which sets analytics cookies.
      </LP>

      <LH2 id="changes">10. Changes to this policy</LH2>
      <LP>
        We may update this Privacy Policy from time to time. Any change will be published on this
        page, and the &ldquo;Last updated&rdquo; date at the top will be revised.
      </LP>

      <LH2 id="contact">11. Contact</LH2>
      <LP>
        {OPERATOR} (aiwant.ro), CUI {OPERATOR_CUI}, {OPERATOR_LOCATION}.
        <br />
        Email: <LA href={mail}>{LEGAL_CONTACT_EMAIL}</LA>
      </LP>
    </LegalPageShell>
  );
}
