import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FolderGit2, LayoutGrid, LogOut, Menu, Settings, X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/logo";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";

const NAV = [
  { to: "/dashboard", label: "Repositories", icon: FolderGit2, end: true },
  { to: "/dashboard/overview", label: "Overview", icon: LayoutGrid },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "group flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-medium",
              "transition-colors duration-150",
              isActive
                ? "bg-surface-2 text-ink ring-line"
                : "text-ink-muted hover:bg-surface-2/60 hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={cn(
                  "size-4 transition-colors",
                  isActive ? "text-accent" : "text-ink-faint group-hover:text-ink-muted",
                )}
              />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function UserCard() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  if (!user) return null;

  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-surface-2 p-2.5 ring-line">
      <Avatar src={user.avatarUrl} name={user.displayName} className="size-7" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink">
          {user.displayName}
        </p>
        <p className="truncate text-[11px] text-ink-faint">
          @{user.githubUsername}
        </p>
      </div>
      <button
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        title="Sign out"
        aria-label="Sign out"
        className="rounded-md p-1.5 text-ink-faint transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-50"
      >
        {logout.isPending ? <Spinner className="size-3.5" /> : <LogOut className="size-3.5" />}
      </button>
    </div>
  );
}

/** Sidebar + content frame used by every signed-in page. */
export function AppShell({ children, title, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col justify-between border-r border-line bg-surface/40 p-4 lg:flex">
        <div>
          <Link to="/dashboard" className="mb-7 flex items-center gap-2.5 px-1">
            <Logo />
            <span className="text-[15px] font-semibold tracking-tight">DevPilot</span>
          </Link>
          <NavItems />
        </div>
        <UserCard />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-fade absolute inset-y-0 left-0 flex w-64 flex-col justify-between border-r border-line bg-canvas p-4">
            <div>
              <div className="mb-7 flex items-center justify-between px-1">
                <Link to="/dashboard" className="flex items-center gap-2.5">
                  <Logo />
                  <span className="text-[15px] font-semibold">DevPilot</span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-md p-1 text-ink-muted hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              </div>
              <NavItems onNavigate={() => setMobileOpen(false)} />
            </div>
            <UserCard />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1.5 text-ink-muted hover:bg-surface-2 hover:text-ink lg:hidden"
          >
            <Menu className="size-4.5" />
          </button>
          <h1 className="truncate text-sm font-medium text-ink">{title}</h1>
          <div className="ml-auto flex items-center gap-2">{actions}</div>
        </header>

        <main key={location.pathname} className="animate-fade flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
