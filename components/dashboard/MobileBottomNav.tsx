"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

export interface BottomNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Exact match against pathname instead of startsWith — use for the root route. */
  exact?: boolean;
  badge?: number;
}

export default function MobileBottomNav({
  items,
  accentColor,
  background,
  borderColor,
  mutedColor,
  moreLabel,
  moreIcon: MoreIcon,
  onMoreClick,
  moreButtonRef,
}: {
  items: BottomNavItem[];
  accentColor: string;
  background: string;
  borderColor: string;
  mutedColor: string;
  moreLabel: string;
  moreIcon: LucideIcon;
  onMoreClick: () => void;
  moreButtonRef?: React.Ref<HTMLButtonElement>;
}) {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed inset-x-0 bottom-0 z-40 flex"
      style={{
        height: "calc(64px + env(safe-area-inset-bottom))",
        paddingBottom: "env(safe-area-inset-bottom)",
        background,
        borderTop: `1px solid ${borderColor}`,
      }}
    >
      {items.map((item) => {
        const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className="relative flex-1 flex flex-col items-center justify-center gap-0.5 min-w-11"
            style={{ color: isActive ? accentColor : mutedColor }}
          >
            <span className="relative flex items-center justify-center" style={{ width: 24, height: 24 }}>
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              {!!item.badge && item.badge > 0 && (
                <span
                  className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center"
                  style={{ background: accentColor, color: "#fff" }}
                >
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
            </span>
            <span className="text-[11px] font-medium leading-none">{item.label}</span>
          </Link>
        );
      })}

      <button
        ref={moreButtonRef}
        onClick={onMoreClick}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 min-w-11"
        style={{ color: mutedColor }}
      >
        <MoreIcon size={20} strokeWidth={1.8} />
        <span className="text-[11px] font-medium leading-none">{moreLabel}</span>
      </button>
    </nav>
  );
}
