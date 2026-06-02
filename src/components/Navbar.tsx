import { Link, useRouterState } from "@tanstack/react-router";
import { LogIn, LogOut, Shield, User } from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/skypvp-logo.png.asset.json";

const links = [
  { to: "/", label: "Home" },
  { to: "/news", label: "News" },
  { to: "/rules", label: "Regole" },
  { to: "/forum", label: "Forum" },
  { to: "/staff", label: "Staff" },
];

export function Navbar() {
  const { user, username, isStaff } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/60 border-b border-border/60">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl">
          <img src={logo.url} alt="SkyPVP" className="h-9 w-9 object-contain" />
          <span className="text-gradient">SkyPVP</span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3 py-1.5 rounded-md text-sm font-semibold transition ${
                path === l.to ? "bg-primary text-primary-foreground" : "hover:bg-secondary text-foreground/80"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {isStaff && (
            <Link to="/staff-panel" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-gradient text-white text-sm font-semibold shadow-sky">
              <Shield className="h-4 w-4" /> StaffPanel
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-foreground/80"><User className="h-4 w-4" /> {username ?? user.email}</span>
              <button onClick={() => supabase.auth.signOut()} className="p-2 rounded-md hover:bg-secondary" aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold">
              <LogIn className="h-4 w-4" /> Accedi
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
