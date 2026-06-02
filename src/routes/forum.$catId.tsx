import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export const Route = createFileRoute("/forum/$catId")({
  component: CatPage,
});

function CatPage() {
  const { catId } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(false);

  const { data: cat } = useQuery({
    queryKey: ["cat", catId],
    queryFn: async () => (await supabase.from("forum_categories").select("*").eq("id", catId).maybeSingle()).data,
  });
  const { data: threads } = useQuery({
    queryKey: ["threads", catId],
    queryFn: async () => {
      const { data: ts } = await supabase.from("forum_threads").select("id,title,created_at,author_id").eq("category_id", catId).order("created_at", { ascending: false });
      const ids = (ts ?? []).map((t: any) => t.author_id);
      if (ids.length === 0) return [];
      const { data: profs } = await supabase.from("profiles").select("id,username").in("id", ids);
      const byId: Record<string, any> = {};
      (profs ?? []).forEach((p: any) => { byId[p.id] = p; });
      return (ts ?? []).map((t: any) => ({ ...t, profiles: byId[t.author_id] ?? null }));
    },
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const { data, error } = await supabase.from("forum_threads").insert({ category_id: catId, title, content, author_id: user.id }).select("id").single();
    if (error) { alert(error.message); return; }
    nav({ to: "/forum/thread/$threadId", params: { threadId: data.id } });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link to="/forum" className="text-primary font-bold">← Forum</Link>
        <h1 className="text-4xl text-gradient mt-2">{cat?.name ?? "Categoria"}</h1>
        <p className="text-muted-foreground">{cat?.description}</p>

        <div className="mt-6">
          {!open ? (
            <button
              onClick={() => { if (!user) { nav({ to: "/login" }); return; } setOpen(true); }}
              className="px-4 py-2 rounded-md bg-primary-gradient text-white font-bold shadow-sky"
            >
              + Apri ticket
            </button>
          ) : (
            <form onSubmit={create} className="cloud-card p-5 space-y-3">
              <input required maxLength={120} placeholder="Titolo" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-md border border-input bg-white" />
              <textarea required maxLength={4000} placeholder="Descrivi..." value={content} onChange={(e) => setContent(e.target.value)} rows={5} className="w-full px-3 py-2 rounded-md border border-input bg-white" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-bold">Pubblica</button>
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-md border">Annulla</button>
              </div>
            </form>
          )}
        </div>

        <div className="mt-6 cloud-card divide-y divide-border">
          {(threads ?? []).length === 0 && <p className="p-8 text-center text-muted-foreground">Nessun ticket.</p>}
          {(threads ?? []).map((t: any) => (
            <Link key={t.id} to="/forum/thread/$threadId" params={{ threadId: t.id }} className="block p-4 hover:bg-secondary/40">
              <p className="font-bold">{t.title}</p>
              <p className="text-xs text-muted-foreground">{t.profiles?.username ?? "Utente"} · {new Date(t.created_at).toLocaleString("it-IT")}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
