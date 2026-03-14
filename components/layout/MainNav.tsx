"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, LogOut, Settings, User2, LayoutGrid, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const linkClass = "px-3 py-2 text-sm font-medium transition hover:text-primary";

function roleLabel(role: UserRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function MainNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading, refetch } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const baseLinks = useMemo(
    () => [
      { href: "/", label: "Home" },
      { href: "/routes", label: "Routes" },
      { href: "/about", label: "About" },
      { href: "/help", label: "Help" },
      { href: "/contact", label: "Contact" },
    ],
    []
  );

  const navLinks = useMemo(() => {
    if (user) {
      const links = [
        baseLinks[0],
        baseLinks[1],
        { href: "/dashboard", label: "Dashboard" },
        baseLinks[2],
        baseLinks[3],
        baseLinks[4],
      ];
      return links;
    }
    return [
      ...baseLinks,
      { href: "/auth/login", label: "Log in" },
      { href: "/auth/register", label: "Sign up" },
    ];
  }, [baseLinks, user]);

  const displayName = user?.displayName ?? user?.email ?? "User";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refetch();
    router.replace("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold text-primary">
          LankaBus
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`${linkClass} ${isActive ? "text-primary" : "text-muted-foreground"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user && role ? (
            <Popover>
              <PopoverTrigger className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-transparent px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                  <Shield className="h-3 w-3" /> {roleLabel(role)}
                </span>
                <span className="truncate max-w-[160px] font-medium">{displayName}</span>
                <ChevronDown className="h-4 w-4 opacity-70" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-1">
                <div className="flex flex-col">
                  <Link href="/dashboard" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-muted">
                    <LayoutGrid className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link href="/account" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-muted">
                    <User2 className="h-4 w-4" /> Edit profile
                  </Link>
                  <Link href="/account#settings" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-muted">
                    <Settings className="h-4 w-4" /> Account settings
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-2 rounded-sm px-3 py-2 text-left text-sm hover:bg-muted">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          ) : null}
        </div>
        <button
          type="button"
          className="inline-flex items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted md:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
        >
          {isOpen ? "Close" : "Menu"}
        </button>
      </div>
      {isOpen ? (
        <nav
          id="mobile-nav"
          className="border-t border-border/60 bg-background px-4 pb-4 pt-2 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {user && role ? (
              <div className="flex flex-col gap-2 rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{displayName}</span>
                  <span className="text-xs text-muted-foreground capitalize">{role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-sm px-2 py-1 text-left text-sm text-red-400 hover:bg-muted"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            ) : null}
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${pathname === href ? "bg-muted text-primary" : "text-muted-foreground hover:bg-muted"}`}
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
