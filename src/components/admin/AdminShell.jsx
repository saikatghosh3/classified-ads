"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  FiGrid,
  FiList,
  FiPlusSquare,
  FiFolder,
  FiMapPin,
  FiUsers,
  FiClock,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink
} from "react-icons/fi";
import AdminThemeToggle from "./AdminThemeToggle.jsx";
import { logoutAction } from "@/app/admin/login/actions.js";

const sections = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: FiGrid, exact: true }]
  },
  {
    title: "Ads",
    items: [
      { href: "/admin/listings", label: "All listings", icon: FiList },
      {
        href: "/admin/listings?status=PENDING",
        label: "Pending approval",
        icon: FiClock,
        pending: true
      },
      { href: "/admin/listings/new", label: "Add listing", icon: FiPlusSquare }
    ]
  },
  {
    title: "Customers",
    items: [
      {
        href: "/admin/users",
        label: "Registered customers",
        icon: FiUsers,
        pendingUsers: true
      }
    ]
  },
  {
    title: "Content",
    items: [
      { href: "/admin/categories", label: "Categories", icon: FiFolder },
      { href: "/admin/locations", label: "Locations", icon: FiMapPin }
    ]
  }
];

export default function AdminShell({
  username,
  pendingCount = 0,
  pendingUserCount = 0,
  children
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const status = searchParams.get("status") || "";

  function isActive(item) {
    if (item.exact) return pathname === item.href;
    if (item.pending) {
      return pathname === "/admin/listings" && status === "PENDING";
    }
    if (item.href === "/admin/listings") {
      return (
        pathname.startsWith("/admin/listings") &&
        pathname !== "/admin/listings/new" &&
        status !== "PENDING"
      );
    }
    if (item.href === "/admin/listings/new") {
      return pathname === "/admin/listings/new";
    }
    return pathname.startsWith(item.href);
  }

  const initial = (username || "A").slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--bg-page)] lg:flex">
      <div className="lg:hidden sticky top-0 z-40 h-[56px] px-3 flex items-center justify-between bg-[var(--bg-header)] text-[var(--text-header)] shadow-md">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center"
          aria-label="Open menu"
        >
          <FiMenu size={18} />
        </button>
        <Link href="/admin" className="no-underline text-[var(--text-header)] text-center leading-tight">
          <span className="block text-[15px] font-bold">ClassifiedAds</span>
          <span className="block text-[10px] opacity-70 tracking-widest uppercase">Admin</span>
        </Link>
        <AdminThemeToggle className="h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 text-[var(--text-header)]" />
      </div>

      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[264px] shrink-0 bg-[var(--bg-header)] text-[var(--text-header)] flex flex-col transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="px-4 pt-4 pb-3 border-b border-white/10">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="no-underline text-[var(--text-header)] leading-tight">
              <span className="block text-[17px] font-bold">ClassifiedAds</span>
              <span className="block text-[10px] opacity-60 tracking-[0.18em] uppercase">
                Admin Panel
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <AdminThemeToggle className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 text-[var(--text-header)]" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="lg:hidden h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-[var(--text-header)]"
                aria-label="Close menu"
              >
                <FiX size={16} />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-white/10 px-2.5 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-8 w-8 shrink-0 rounded-full bg-[var(--color-orange)] text-white text-[13px] font-bold inline-flex items-center justify-center">
                {initial}
              </span>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold truncate">{username}</div>
                <div className="text-[10px] opacity-60">Administrator</div>
              </div>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Log out"
                className="h-8 px-2 rounded-lg bg-white/10 hover:bg-red-500/80 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-header)] transition-colors whitespace-nowrap"
              >
                <FiLogOut size={14} />
                Log out
              </button>
            </form>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {sections.map((section) => (
            <div key={section.title} className="mb-4">
              <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] opacity-50">
                {section.title}
              </div>
              <div className="flex flex-col gap-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg no-underline text-[13px] text-[var(--text-header)] transition-colors ${
                        active ? "bg-white/20 font-semibold" : "hover:bg-white/10"
                      }`}
                    >
                      <Icon size={16} className="shrink-0 opacity-90" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.pending && pendingCount > 0 && (
                        <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[var(--color-orange)] text-white text-[11px] font-bold inline-flex items-center justify-center">
                          {pendingCount}
                        </span>
                      )}
                      {item.pendingUsers && pendingUserCount > 0 && (
                        <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[var(--color-orange)] text-white text-[11px] font-bold inline-flex items-center justify-center">
                          {pendingUserCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-[12px] text-[var(--text-header)] no-underline transition-colors"
          >
            <FiExternalLink size={14} /> View public site
          </Link>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="px-4 md:px-6 lg:px-8 py-6 max-w-[1200px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
