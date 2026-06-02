import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bug, Flag, HelpCircle, Gavel, Lightbulb, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export const Route = createFileRoute("/forum/")({
  head: () => ({ meta: [{ title: "Forum · SkyPVP" }] }),
  component: ForumPage,
});

const ICONS: Record<string, any> = { bug: Bug, flag: Flag, "help-circle": HelpCircle, gavel: Gavel, lightbulb: Lightbulb };

function ForumPage() {
  const { user } = useAuth();
  const { data: cats } = useQuery({
    queryKey: ["forum-cats"],
    queryFn: async () => (await supabase.from("forum_categories").select("*").order("sort_order")).data ?? [],
  });
  const { data: threads } = useQuery({
    queryKey: ["forum-threads"],
    queryFn: async () => {
      const { data: ts } = await supabase.from("forum_threads").select("id,title,created_at,category_id,author_id").order("created_at", { ascending: false }).limit(20);
      const ids = (ts ?? []).map((t: any) => t.author_id);
      if (ids.length === 0) return [];
      const { data: profs } = await supabase.from("profiles").select("id,username").in("id", ids);
      const byId: Record<string, any> = {};
      (profs ?? []).forEach((p: any) => { byId[p.id] = p; });
      return (ts ?? []).map((t: any) => ({ ...t, profiles: byId[t.author_id] ?? null }));
    },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <p className="text-sm tracking-widest font-bold text-primary">SUPPORTO</p>
          <h1 className="text-5xl text-gradient mt-1">Forum & Ticket</h1>
          <p className="text-muted-foreground mt-2">Apri una richiesta nelle sezioni sotto. Solo lo staff può rispondere.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(cats ?? []).map((c: any) => {
            const Icon = ICONS[c.icon ?? ""] ?? MessageSquare;
            const count = (threads ?? []).filter((t: any) => t.category_id === c.id).length;
            return (
              <Link key={c.id} to="/forum/$catId" params={{ catId: c.id }} className="cloud-card p-5 shadow-sky/20 hover:shadow-sky transition flex gap-3 items-start">
                <div className="w-11 h-11 rounded-xl bg-primary-gradient flex items-center justify-center text-white"><Icon className="h-5 w-5" /></div>
                <div className="flex-1">
                  <h3 className="font-extrabold flex justify-between">{c.name} <span className="text-muted-foreground text-sm">{count}</span></h3>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <h2 className="text-2xl font-extrabold mt-12 mb-4">Ticket recenti</h2>
        <div className="cloud-card divide-y divide-border">
          {(threads ?? []).length === 0 && (
            <p className="p-8 text-center text-muted-foreground">{user ? "Nessun ticket — apri il primo!" : "Nessun ticket — accedi per crearne uno."}</p>
          )}
          {(threads ?? []).map((t: any) => (
            <Link key={t.id} to="/forum/thread/$threadId" params={{ threadId: t.id }} className="block p-4 hover:bg-secondary/40 transition">
              <p className="font-bold">{t.title}</p>
              <p className="text-xs text-muted-foreground">{t.profiles?.username ?? "Utente"} · {new Date(t.created_at).toLocaleString("it-IT")}</p>
            </Link>
          ))}
        </div>

        {!user && (
          <div className="cloud-card mt-6 p-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">🔒 Devi essere loggato per aprire ticket.</p>
            <Link to="/login" className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-bold">Accedi</Link>
          </div>
        )}
      </div>
    </div>
  );
}
