import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export const Route = createFileRoute("/forum/thread/$threadId")({
  component: ThreadPage,
});

function ThreadPage() {
  const { threadId } = Route.useParams();
  const { user, isStaff } = useAuth();
  const [reply, setReply] = useState("");

  const { data: thread } = useQuery({
    queryKey: ["thread", threadId],
    queryFn: async () => {
      const { data: t } = await supabase.from("forum_threads").select("*").eq("id", threadId).maybeSingle();
      if (!t) return null;
      const { data: p } = await supabase.from("profiles").select("username").eq("id", t.author_id).maybeSingle();
      return { ...t, profiles: p };
    },
  });
  const { data: replies, refetch } = useQuery({
    queryKey: ["replies", threadId],
    queryFn: async () => {
      const { data: rs } = await supabase.from("forum_replies").select("*").eq("thread_id", threadId).order("created_at");
      const ids = (rs ?? []).map((r: any) => r.author_id);
      if (ids.length === 0) return [];
      const { data: profs } = await supabase.from("profiles").select("id,username").in("id", ids);
      const byId: Record<string, any> = {};
      (profs ?? []).forEach((p: any) => { byId[p.id] = p; });
      return (rs ?? []).map((r: any) => ({ ...r, profiles: byId[r.author_id] ?? null }));
    },
  });

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !reply.trim()) return;
    const { error } = await supabase.from("forum_replies").insert({ thread_id: threadId, content: reply, author_id: user.id });
    if (error) return alert(error.message);
    setReply("");
    refetch();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link to="/forum" className="text-primary font-bold">← Forum</Link>
        {thread && (
          <article className="cloud-card p-6 mt-3 shadow-sky/30">
            <h1 className="text-2xl font-extrabold">{thread.title}</h1>
            <p className="text-xs text-muted-foreground">{(thread as any).profiles?.username} · {new Date(thread.created_at).toLocaleString("it-IT")}</p>
            <p className="mt-3 whitespace-pre-wrap">{thread.content}</p>
          </article>
        )}

        <h2 className="text-xl font-extrabold mt-8 mb-3">Risposte</h2>
        <div className="space-y-3">
          {(replies ?? []).map((r: any) => (
            <div key={r.id} className="cloud-card p-4">
              <p className="text-xs font-bold text-primary">{r.profiles?.username ?? "Utente"} <span className="text-muted-foreground font-normal">· {new Date(r.created_at).toLocaleString("it-IT")}</span></p>
              <p className="mt-1 whitespace-pre-wrap">{r.content}</p>
            </div>
          ))}
          {(replies ?? []).length === 0 && <p className="text-muted-foreground text-sm">Nessuna risposta ancora.</p>}
        </div>

        {user ? (
          <form onSubmit={send} className="cloud-card p-4 mt-6">
            <textarea required maxLength={4000} rows={3} placeholder={isStaff ? "Rispondi come Staff..." : "Aggiungi un messaggio..."} value={reply} onChange={(e) => setReply(e.target.value)} className="w-full px-3 py-2 rounded-md border border-input bg-white" />
            <button className="mt-2 px-4 py-2 rounded-md bg-primary-gradient text-white font-bold">Invia</button>
          </form>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground"><Link to="/login" className="text-primary font-bold">Accedi</Link> per rispondere.</p>
        )}
      </div>
    </div>
  );
}
