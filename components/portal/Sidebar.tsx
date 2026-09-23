"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Receipt,
  Bell,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import MobileTopBar from "@/components/dashboard/MobileTopBar";
import MobileBottomNav, { type BottomNavItem } from "@/components/dashboard/MobileBottomNav";
import MobileDrawer from "@/components/dashboard/MobileDrawer";

const NAV = [
  { label: "Dashboard", href: "/portal", icon: LayoutDashboard },
  { label: "Proiecte", href: "/portal/projects", icon: FolderKanban },
  { label: "Documente", href: "/portal/documents", icon: FileText },
  { label: "Facturi", href: "/portal/invoices", icon: Receipt },
  { label: "Notificări", href: "/portal/notifications", icon: Bell },
  { label: "Setări", href: "/portal/settings", icon: Settings },
];

const DRAWER_LINKS = [
  { label: "Documente", href: "/portal/documents", icon: FileText },
  { label: "Setări", href: "/portal/settings", icon: Settings },
];

function SidebarContent({
  pathname,
  unreadCount,
  userName,
  userEmail,
}: {
  pathname: string;
  unreadCount: number;
  userName: string;
  userEmail: string;
}) {
  return (
    <div className="flex flex-col h-full" style={{ background: "var(--color-midnight)" }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b" style={{ borderColor: "var(--color-border-dark)" }}>
        <Image src="/images/logo.png" alt="AiWANT" width={36} height={36} style={{ height: 36, width: "auto" }} />
        <div>
          <div className="font-black text-base tracking-widest" style={{ color: "var(--color-text-on-dark)", fontFamily: "var(--font-display)" }}>AiWANT</div>
          <div className="text-[8px] font-semibold" style={{ color: "var(--color-gold)", letterSpacing: "0.1em" }}>CLIENT PORTAL</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {NAV.map((item) => {
          const isActive = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group relative"
              style={{
                background: isActive ? "rgba(212,168,67,0.12)" : "transparent",
                color: isActive ? "var(--color-gold)" : "var(--color-text-muted)",
              }}
            >
              <Icon size={18} strokeWidth={isActive ? 2 : 1.8} />
              <span>{item.label}</span>
              {item.label === "Notificări" && unreadCount > 0 && (
                <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "var(--color-gold)", color: "var(--color-midnight)" }}>
                  {unreadCount}
                </span>
              )}
              {isActive && <ChevronRight size={14} className="ml-auto" style={{ color: "var(--color-gold)" }} />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-4 pb-6 space-y-2 border-t pt-4" style={{ borderColor: "var(--color-border-dark)" }}>
        <Link href="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors duration-150" style={{ color: "var(--color-text-muted)" }}>
          <ExternalLink size={16} />
          Înapoi la site
        </Link>

        <div className="px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
          <p className="text-sm font-medium truncate" style={{ color: "var(--color-text-on-dark)" }}>{userName}</p>
          <p className="text-xs truncate" style={{ color: "var(--color-text-muted)" }}>{userEmail}</p>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors duration-150"
          style={{ color: "var(--color-text-muted)" }}
        >
          <LogOut size={16} />
          Deconectare
        </button>
      </div>
    </div>
  );
}

function DrawerNav({ userName, userEmail }: { userName: string; userEmail: string }) {
  return (
    <div className="flex flex-col h-full">
      <nav className="flex-1 px-2 py-2 space-y-1">
        {DRAWER_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium"
              style={{ color: "var(--color-text-on-dark)" }}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-2 pb-2 space-y-2 border-t pt-4" style={{ borderColor: "var(--color-border-dark)" }}>
        <Link href="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm" style={{ color: "var(--color-text-muted)" }}>
          <ExternalLink size={16} />
          Înapoi la site
        </Link>

        <div className="px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
          <p className="text-sm font-medium truncate" style={{ color: "var(--color-text-on-dark)" }}>{userName}</p>
          <p className="text-xs truncate" style={{ color: "var(--color-text-muted)" }}>{userEmail}</p>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          <LogOut size={16} />
          Deconectare
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ unreadCount, userName, userEmail }: { unreadCount: number; userName: string; userEmail: string }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  const BOTTOM_ITEMS: BottomNavItem[] = [
    { label: "Acasă", href: "/portal", icon: LayoutDashboard, exact: true },
    { label: "Proiecte", href: "/portal/projects", icon: FolderKanban },
    { label: "Facturi", href: "/portal/invoices", icon: Receipt },
    { label: "Notificări", href: "/portal/notifications", icon: Bell, badge: unreadCount },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 flex-shrink-0 sticky top-0 h-dvh" style={{ background: "var(--color-midnight)", borderRight: "1px solid var(--color-border-dark)" }}>
        <SidebarContent pathname={pathname} unreadCount={unreadCount} userName={userName} userEmail={userEmail} />
      </aside>

      {/* Mobile top bar */}
      <MobileTopBar
        homeHref="/portal"
        label="CLIENT PORTAL"
        labelColor="var(--color-gold)"
        background="var(--color-midnight)"
        borderColor="var(--color-border-dark)"
        rightSlot={
          <Link
            href="/portal/notifications"
            aria-label="Notificări"
            className="relative flex items-center justify-center"
            style={{ width: 44, height: 44, color: "var(--color-text-on-dark)" }}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center"
                style={{ background: "var(--color-gold)", color: "var(--color-midnight)" }}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
        }
      />

      {/* Mobile bottom nav */}
      <MobileBottomNav
        items={BOTTOM_ITEMS}
        accentColor="var(--color-gold)"
        background="var(--color-midnight)"
        borderColor="var(--color-border-dark)"
        mutedColor="var(--color-text-muted)"
        moreLabel="Mai mult"
        moreIcon={Menu}
        onMoreClick={() => setDrawerOpen(true)}
        moreButtonRef={moreButtonRef}
      />

      {/* Mobile drawer */}
      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        label="Meniu portal client"
        background="var(--color-midnight)"
        triggerRef={moreButtonRef}
      >
        <DrawerNav userName={userName} userEmail={userEmail} />
      </MobileDrawer>
    </>
  );
}
