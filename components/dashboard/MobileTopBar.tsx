"use client";

import Image from "next/image";
import Link from "next/link";

// height/padding-top add up to exactly 56px of content below the notch,
// since Tailwind's border-box preflight makes padding-top eat into `height`.
export default function MobileTopBar({
  homeHref,
  label,
  labelColor,
  background,
  borderColor,
  rightSlot,
}: {
  homeHref: string;
  label: string;
  labelColor: string;
  background: string;
  borderColor: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div
      className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 w-full"
      style={{
        height: "calc(56px + env(safe-area-inset-top))",
        paddingTop: "env(safe-area-inset-top)",
        background,
        borderBottom: `1px solid ${borderColor}`,
      }}
    >
      <Link href={homeHref} className="flex items-center gap-2 min-w-0">
        <Image src="/images/logo.png" alt="AiWANT" width={32} height={32} style={{ height: 32, width: "auto" }} />
        <div className="leading-none">
          <div
            className="font-black text-sm tracking-widest"
            style={{ color: "var(--color-text-on-dark)", fontFamily: "var(--font-display)" }}
          >
            AiWANT
          </div>
          <div className="text-[8px] font-semibold" style={{ color: labelColor, letterSpacing: "0.1em" }}>
            {label}
          </div>
        </div>
      </Link>
      {rightSlot}
    </div>
  );
}
