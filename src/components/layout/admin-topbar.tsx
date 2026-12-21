"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Settings,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiRequest } from "@/lib/api-client";
import type { AdminUserDto } from "@/types/entities";

const SEGMENT_TITLES: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  enquiries: "Enquiries",
  customers: "Customers",
  documents: "Documents",
  packages: "Packages",
  admins: "Admin Management",
  settings: "Settings",
};

interface AdminTopbarProps {
  admin: AdminUserDto;
  onOpenMobile: () => void;
}

export function AdminTopbar({ admin, onOpenMobile }: AdminTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((seg, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const label =
      SEGMENT_TITLES[seg] ?? (/^[a-f0-9]{24}$/i.test(seg) ? "Details" : seg);
    return { href, label };
  });

  const pageTitle = crumbs[crumbs.length - 1]?.label || "Dashboard";
  const initials = admin.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      toast.success("Signed out");
      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/15 bg-[#0043A7] px-4 text-white shadow-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg border border-white/20 bg-white/10 p-2 text-white transition-colors hover:bg-white/20 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4 text-white" />
        </button>

        <div>
          <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
            {pageTitle}
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1 text-xs text-blue-100/90 sm:flex"
          >
            {crumbs.map((crumb, idx) => {
              const isLast = idx === crumbs.length - 1;
              return (
                <span key={crumb.href} className="flex items-center gap-1">
                  {idx > 0 ? (
                    <ChevronRight className="h-3 w-3 text-white/80" />
                  ) : null}
                  {isLast || crumb.href === "/admin" ? (
                    <span className={isLast ? "font-medium text-white" : "text-blue-100/90"}>
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-blue-100/90 transition-colors hover:text-white"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </span>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Profile Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-left text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-semibold text-[#0043A7]">
              {initials || <User className="h-3.5 w-3.5 text-[#0043A7]" />}
            </span>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-white">
                {admin.name}
              </p>
              <p className="text-[11px] leading-tight text-blue-100">
                {admin.role === "SUPER_ADMIN" ? "Super Admin" : "Staff"}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-white" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#172033]">
                {admin.name}
              </p>
              <p className="truncate text-xs text-[#64748B]">{admin.email}</p>
              <p className="pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#0043A7]">
                {admin.role === "SUPER_ADMIN" ? "Super Admin" : "Staff Member"}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/admin/settings" className="flex w-full items-center">
              <Settings className="h-4 w-4 text-[#64748B]" />
              Account Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={loggingOut}
            onClick={handleLogout}
            className="text-red-600 focus:bg-red-50 focus:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
