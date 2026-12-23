"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FolderLock,
  LayoutDashboard,
  MessageSquareText,
  // Package,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { hasModulePermission, isSuperAdmin } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { AdminUserDto } from "@/types/entities";
import { MODULES, type ModulePermission } from "@/types/permissions";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  moduleKey?: ModulePermission;
  superAdminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Enquiries",
    href: "/admin/enquiries",
    icon: MessageSquareText,
    moduleKey: MODULES.ENQUIRIES,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    moduleKey: MODULES.CUSTOMERS,
  },
  {
    label: "Documents",
    href: "/admin/documents",
    icon: FolderLock,
    moduleKey: MODULES.DOCUMENTS,
  },
  // {
  //   label: "Packages",
  //   href: "/admin/packages",
  //   icon: Package,
  //   moduleKey: MODULES.PACKAGES,
  // },
  {
    label: "Admin Management",
    href: "/admin/admins",
    icon: Shield,
    superAdminOnly: true,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

interface AdminSidebarProps {
  admin: AdminUserDto;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  admin,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const superAdmin = isSuperAdmin(admin);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly) return superAdmin;
    if (item.moduleKey) return hasModulePermission(admin, item.moduleKey);
    return true;
  });

  function renderSidebarContent(isCollapsed: boolean) {
    return (
      <div className="flex h-full flex-col border-r border-white/15 bg-[#0043A7] text-white">
        {/* Brand / Logo Area */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-white/15 px-4",
            isCollapsed ? "justify-center" : "justify-between",
          )}
        >
          <Link
            href="/admin/dashboard"
            className="flex items-center overflow-hidden bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            onClick={onCloseMobile}
            title="WESA Admin Dashboard"
          >
            <img
              src="/logo3.jpg"
              alt="WESA Logo"
              className={cn(
                "w-auto object-contain bg-transparent mix-blend-screen transition-all",
                isCollapsed ? "h-6 max-w-[44px]" : "h-9 max-w-[165px]",
              )}
              style={{
                filter: "grayscale(1) contrast(1000%) brightness(1.1)",
              }}
            />
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-white/85 transition-colors hover:bg-white/15 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {!isCollapsed ? (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-100/75">
              Workspace
            </p>
          ) : null}

          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  isCollapsed && "justify-center px-2",
                  isActive
                    ? "bg-white/20 font-semibold text-white shadow-xs ring-1 ring-white/20"
                    : "font-medium text-white/95 hover:bg-white/10 hover:text-white",
                )}
              >
                {isActive ? (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-white"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className="h-4 w-4 shrink-0 text-white" />
                {!isCollapsed ? (
                  <span className="truncate text-white">{item.label}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Footer / Collapse Control */}
        <div className="border-t border-white/15 p-3">
          {!isCollapsed ? (
            <div className="mb-2.5 rounded-lg border border-white/15 bg-white/10 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-white">
                  {admin.name}
                </p>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0043A7]">
                  {admin.role === "SUPER_ADMIN" ? "Super Admin" : "Staff"}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-blue-100/85">
                {admin.email}
              </p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-2.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 lg:flex cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4 text-white" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 text-white" />
                <span>Collapse Menu</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 transition-[width] duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A1931]/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] shrink-0 shadow-xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
