import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type StaffRole = "owner" | "admin" | "developer" | "moderator" | "helper" | "player";

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roles: StaffRole[];
  isStaff: boolean;
  isAdmin: boolean;
  username: string | null;
}

const STAFF_ROLES: StaffRole[] = ["owner", "admin", "developer", "moderator", "helper"];

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      if (!mounted) return;
      setSession(s);
      if (s?.user) {
        setLoading(true);
        setTimeout(() => loadProfile(s.user.id), 0);
      } else {
        setRoles([]);
        setUsername(null);
        setLoading(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        loadProfile(data.session.user.id);
      } else {
        setLoading(false);
      }
    });

    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  async function loadProfile(uid: string) {
    const [{ data: r }, { data: p }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", uid),
      supabase.from("profiles").select("username").eq("id", uid).maybeSingle(),
    ]);
    setRoles((r ?? []).map((x) => x.role as StaffRole));
    setUsername(p?.username ?? null);
    setLoading(false);
  }

  const isStaff = roles.some((r) => STAFF_ROLES.includes(r));
  const isAdmin = roles.includes("owner") || roles.includes("admin");

  return { user: session?.user ?? null, session, loading, roles, isStaff, isAdmin, username };
}
