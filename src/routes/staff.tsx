import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Crown, Shield, Code, Wrench, HandHelping } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/staff")({
  head: () => ({ meta: [{ title: "Staff · SkyPVP" }] }),
  component: StaffPage,
});

const GROUPS = [
  { role: "owner", label: "Owner", icon: Crown, color: "from-amber-400 to-yellow-500" },
  { role: "admin", label: "Administrator", icon: Shield, color: "from-rose-400 to-red-500" },
  { role: "developer", label: "Developer", icon: Code, color: "from-cyan-400 to-blue-500" },
  { role: "moderator", label: "Moderator", icon: Wrench, color: "from-green-400 to-emerald-500" },
  { role: "helper", label: "Helper", icon: HandHelping, color: "from-violet-400 to-purple-500" },
] as const;

function StaffPage() {
  const { data } = useQuery({
    queryKey: ["staff"],
    queryFn: async () => {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role,description,sort_order,user_id")
        .neq("role", "player")
        .order("sort_order");
      const ids = (roles ?? []).map((r: any) => r.user_id);
      if (ids.length === 0) return [];
      const { data: profs } = await supabase.from("profiles").select("id,username,minecraft_username,bio").in("id", ids);
      const byId: Record<string, any> = {};
      (profs ?? []).forEach((p: any) => { byId[p.id] = p; });
      return (roles ?? []).map((r: any) => ({ ...r, profiles: byId[r.user_id] ?? null }));
    },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <p className="text-sm tracking-widest font-bold text-primary">THE CREW</p>
          <h1 className="text-5xl text-gradient mt-1">Lo Staff</h1>
          <p className="text-muted-foreground mt-2">I custodi del cielo di SkyPVP.</p>
        </div>

        <div className="space-y-10">
          {GROUPS.map((g) => {
            const members = (data ?? []).filter((m: any) => m.role === g.role);
            if (members.length === 0) return null;
            const Icon = g.icon;
            return (
              <section key={g.role}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${g.color} flex items-center justify-center text-white shadow-sky`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold">{g.label}</h2>
                    <p className="text-xs text-muted-foreground">{members.length} {members.length === 1 ? "membro" : "membri"}</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {members.map((m: any, i) => {
                    const name = m.profiles?.minecraft_username || m.profiles?.username || "Player";
                    return (
                      <div key={i} className="cloud-card p-4 flex items-center gap-3 shadow-sky/20">
                        <img src={`https://mc-heads.net/avatar/${encodeURIComponent(name)}/64`} alt={name} className="w-12 h-12 rounded-md" />
                        <div className="min-w-0">
                          <p className="font-extrabold truncate">{name}</p>
                          <p className="text-xs font-semibold text-primary flex items-center gap-1"><Icon className="h-3 w-3" /> {g.label}</p>
                          {(m.description || m.profiles?.bio) && (
                            <p className="text-xs text-muted-foreground truncate">{m.description || m.profiles?.bio}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
