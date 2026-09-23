"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Users, FolderKanban, Settings, LogOut, MessageSquare, Menu, ChevronRight, ExternalLink, Shield, BookOpen } from "lucide-react";
import MobileTopBar from "@/components/dashboard/MobileTopBar";
import MobileBottomNav, { type BottomNavItem } from "@/components/dashboard/MobileBottomNav";
import MobileDrawer from "@/components/dashboard/MobileDrawer";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Clienți", href: "/admin/clients", icon: Users },
  { label: "Proiecte", href: "/admin/projects", icon: FolderKanban },
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Contacte", href: "/admin/contacts", icon: MessageSquare },
  { label: "Setări", href: "/admin/settings", icon: Settings },
];

const DRAWER_LINKS = [
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Setări", href: "/admin/settings", icon: Settings },
];

function SidebarContent({ pathname }: { pathname: string }) {
  return (
    <div className="flex flex-col h-full" style={{ background: "#0A1628" }}>
      <div className="flex items-center gap-3 px-6 py-6 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <Image src="/images/logo.png" alt="AiWANT" width={36} height={36} style={{ height: 36, width: "auto" }} />
        <div>
          <div className="font-black text-base tracking-widest" style={{ color: "var(--color-text-on-dark)", fontFamily: "var(--font-display)" }}>AiWANT</div>
          <div className="flex items-center gap-1 text-[8px] font-semibold" style={{ color: "#EF4444", letterSpacing: "0.1em" }}>
            <Shield size={8} /> ADMIN PANEL
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {NAV.map((item) => {
          const isActive = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150"
              style={{ background: isActive ? "rgba(239,68,68,0.12)" : "transparent", color: isActive ? "#EF4444" : "rgba(255,255,255,0.6)" }}>
              <Icon size={18} />
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-6 space-y-2 border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <Link href="/portal" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          <ExternalLink size={16} /> Portal client
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          <LogOut size={16} /> Deconectare
        </button>
      </div>
    </div>
  );
}

function DrawerNav() {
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

      <div className="px-2 pb-2 space-y-2 border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <Link href="/portal" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          <ExternalLink size={16} /> Portal client
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          <LogOut size={16} /> Deconectare
        </button>
      </div>
    </div>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  const BOTTOM_ITEMS: BottomNavItem[] = [
    { label: "Acasă", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Clienți", href: "/admin/clients", icon: Users },
    { label: "Proiecte", href: "/admin/projects", icon: FolderKanban },
    { label: "Contacte", href: "/admin/contacts", icon: MessageSquare },
  ];

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 flex-shrink-0 sticky top-0 h-dvh" style={{ background: "#0A1628", borderRight: "1px solid rgba(255,255,255,0.06)" }}>
        <SidebarContent pathname={pathname} />
      </aside>

      <MobileTopBar
        homeHref="/admin"
        label="ADMIN"
        labelColor="#EF4444"
        background="#0A1628"
        borderColor="rgba(255,255,255,0.06)"
      />

      <MobileBottomNav
        items={BOTTOM_ITEMS}
        accentColor="#EF4444"
        background="#0A1628"
        borderColor="rgba(255,255,255,0.06)"
        mutedColor="rgba(255,255,255,0.6)"
        moreLabel="Mai mult"
        moreIcon={Menu}
        onMoreClick={() => setDrawerOpen(true)}
        moreButtonRef={moreButtonRef}
      />

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        label="Meniu admin"
        background="#0A1628"
        triggerRef={moreButtonRef}
      >
        <DrawerNav />
      </MobileDrawer>
    </>
  );
}
