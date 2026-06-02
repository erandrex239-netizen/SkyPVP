import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import {
  createForumCategory,
  createNews,
  createRule,
  deleteForumCategory,
  deleteForumThread,
  deleteNews,
  deletePlayer,
  deleteRule,
  listAllUsers,
  resetPlayerPassword,
  setUserRole,
  updatePlayerEmail,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/staff-panel")({
  head: () => ({ meta: [{ title: "StaffPanel · SkyPVP" }] }),
  component: StaffPanelPage,
});

type Tab = "news" | "rules" | "staff" | "players" | "forum";

function StaffPanelPage() {
  const { user, isStaff, isAdmin, loading } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>("news");

  useEffect(() => {
    if (!loading && !isStaff) nav({ to: "/login" });
  }, [loading, isStaff, nav]);

  if (loading || !user) return <div className="min-h-screen"><Navbar /><p className="p-10 text-center">Caricamento...</p></div>;
  if (!isStaff) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-4xl text-gradient">StaffPanel</h1>
        <p className="text-muted-foreground">Gestisci news, regole, forum e staff.</p>

        <div className="flex flex-wrap gap-2 mt-6 border-b border-border">
          {(["news", "rules", "forum", "staff", "players"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 font-bold capitalize ${tab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground"}`}>
              {t === "news" ? "News" : t === "rules" ? "Regole" : t === "forum" ? "Forum" : t === "staff" ? "Staff" : "Players"}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "news" && <NewsManager />}
          {tab === "rules" && <RulesManager />}
          {tab === "forum" && <ForumManager />}
          {tab === "staff" && <StaffManager canEdit={isAdmin} />}
          {tab === "players" && <PlayersManager canEdit={isAdmin} />}
        </div>
      </div>
    </div>
  );
}

function NewsManager() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const addNews = useServerFn(createNews);
  const removeNews = useServerFn(deleteNews);
  const [title, setTitle] = useState(""); const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState(""); const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: ["sp-news"], queryFn: async () => (await supabase.from("news").select("*").order("created_at", { ascending: false })).data ?? [] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      let finalUrl = imageUrl.trim() || null;
      if (file) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${user!.id}/${Date.now()}.${ext}`;
        const up = await supabase.storage.from("news-images").upload(path, file, { upsert: false });
        if (up.error) throw up.error;
        finalUrl = supabase.storage.from("news-images").getPublicUrl(path).data.publicUrl;
      }
      await addNews({ data: { title, content, imageUrl: finalUrl } });
      setTitle(""); setContent(""); setImageUrl(""); setFile(null);
      qc.invalidateQueries({ queryKey: ["sp-news"] });
      qc.invalidateQueries({ queryKey: ["news"] });
    } catch (err: any) { alert(err.message); }
    finally { setBusy(false); }
  }
  async function del(id: string) {
    await removeNews({ data: { id } });
    qc.invalidateQueries({ queryKey: ["sp-news"] });
    qc.invalidateQueries({ queryKey: ["news"] });
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <form onSubmit={add} className="cloud-card p-5 space-y-3">
        <h2 className="text-xl font-extrabold">Nuova news</h2>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titolo" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
        <textarea required rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Contenuto" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
        <div className="space-y-2 rounded-md border border-dashed border-input p-3 bg-sky-50/40">
          <p className="text-xs font-bold text-muted-foreground">Immagine (opzionale)</p>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Incolla un link (es. imgur)" className="w-full px-3 py-2 rounded-md border border-input bg-white text-sm" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">oppure</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs" />
          </div>
          {(file || imageUrl) && (
            <img src={file ? URL.createObjectURL(file) : imageUrl} alt="preview" className="max-h-40 rounded-md mt-1" />
          )}
        </div>
        <button disabled={busy} className="px-4 py-2 rounded-md bg-primary-gradient text-white font-bold disabled:opacity-60">
          {busy ? "Pubblicazione..." : "Pubblica"}
        </button>
      </form>
      <div className="space-y-3">
        {(data ?? []).map((n: any) => (
          <div key={n.id} className="cloud-card p-4">
            <div className="flex justify-between gap-2">
              <p className="font-bold">{n.title}</p>
              <button onClick={() => del(n.id)} className="text-destructive text-sm font-bold">Elimina</button>
            </div>
            <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString("it-IT")}</p>
            {n.image_url && <img src={n.image_url} alt="" className="mt-2 max-h-32 rounded-md" />}
            <p className="text-sm mt-1 whitespace-pre-wrap">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RulesManager() {
  const qc = useQueryClient();
  const addRule = useServerFn(createRule);
  const removeRule = useServerFn(deleteRule);
  const [category, setCategory] = useState(""); const [title, setTitle] = useState(""); const [content, setContent] = useState("");
  const { data } = useQuery({ queryKey: ["sp-rules"], queryFn: async () => (await supabase.from("rules").select("*").order("category").order("sort_order")).data ?? [] });
  async function add(e: React.FormEvent) {
    e.preventDefault();
    try { await addRule({ data: { category, title, content } }); }
    catch (error: any) { return alert(error.message); }
    setTitle(""); setContent(""); qc.invalidateQueries({ queryKey: ["sp-rules"] });
  }
  async function del(id: string) { await removeRule({ data: { id } }); qc.invalidateQueries({ queryKey: ["sp-rules"] }); }
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <form onSubmit={add} className="cloud-card p-5 space-y-3">
        <h2 className="text-xl font-extrabold">Nuova regola</h2>
        <input required value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria (es. Generali)" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titolo" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
        <textarea required rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Descrizione" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
        <button className="px-4 py-2 rounded-md bg-primary-gradient text-white font-bold">Aggiungi</button>
      </form>
      <div className="space-y-2">
        {(data ?? []).map((r: any) => (
          <div key={r.id} className="cloud-card p-3 flex justify-between gap-2">
            <div><p className="text-xs text-primary font-bold">{r.category}</p><p className="font-bold">{r.title}</p><p className="text-xs text-muted-foreground">{r.content}</p></div>
            <button onClick={() => del(r.id)} className="text-destructive text-sm font-bold">Elimina</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ForumManager() {
  const qc = useQueryClient();
  const addForumCat = useServerFn(createForumCategory);
  const removeForumCat = useServerFn(deleteForumCategory);
  const removeForumThread = useServerFn(deleteForumThread);
  const { data: cats } = useQuery({ queryKey: ["sp-cats"], queryFn: async () => (await supabase.from("forum_categories").select("*").order("sort_order")).data ?? [] });
  const { data: threads } = useQuery({ queryKey: ["sp-threads"], queryFn: async () => (await supabase.from("forum_threads").select("id,title,created_at,category_id").order("created_at", { ascending: false })).data ?? [] });
  const [name, setName] = useState(""); const [desc, setDesc] = useState(""); const [icon, setIcon] = useState("help-circle");
  async function addCat(e: React.FormEvent) {
    e.preventDefault();
    try { await addForumCat({ data: { name, description: desc, icon } }); }
    catch (error: any) { return alert(error.message); }
    setName(""); setDesc(""); qc.invalidateQueries({ queryKey: ["sp-cats"] });
  }
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-4">
        <form onSubmit={addCat} className="cloud-card p-5 space-y-3">
          <h2 className="text-xl font-extrabold">Nuova categoria</h2>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descrizione" className="w-full px-3 py-2 rounded-md border border-input bg-white" />
          <select value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full px-3 py-2 rounded-md border border-input bg-white">
            <option value="bug">bug</option><option value="flag">flag</option><option value="help-circle">help-circle</option><option value="gavel">gavel</option><option value="lightbulb">lightbulb</option>
          </select>
          <button className="px-4 py-2 rounded-md bg-primary-gradient text-white font-bold">Crea</button>
        </form>
        <div className="space-y-2">
          {(cats ?? []).map((c: any) => (
            <div key={c.id} className="cloud-card p-3 flex justify-between">
              <span className="font-bold">{c.name}</span>
              <button onClick={async () => { await removeForumCat({ data: { id: c.id } }); qc.invalidateQueries({ queryKey: ["sp-cats"] }); }} className="text-destructive text-sm font-bold">Elimina</button>
            </div>
          ))}
        </div>
      </div>
      <div className="cloud-card p-5">
        <h2 className="text-xl font-extrabold mb-3">Thread recenti</h2>
        <div className="space-y-2 max-h-[500px] overflow-auto">
          {(threads ?? []).map((t: any) => (
            <div key={t.id} className="flex justify-between text-sm border-b border-border pb-2">
              <span>{t.title}</span>
              <button onClick={async () => { if (confirm("Eliminare?")) { await removeForumThread({ data: { id: t.id } }); qc.invalidateQueries({ queryKey: ["sp-threads"] }); } }} className="text-destructive font-bold">×</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StaffManager({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const setRole = useServerFn(setUserRole);
  const list = useServerFn(listAllUsers);
  const { data } = useQuery({ queryKey: ["all-users"], queryFn: () => list(), enabled: canEdit });
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newRole, setNewRole] = useState("helper");
  const [newDesc, setNewDesc] = useState("");

  if (!canEdit) return <p className="text-muted-foreground">Solo Owner e Admin possono gestire lo staff.</p>;
  return (
    <div className="space-y-3">
      <form onSubmit={async (e) => {
        e.preventDefault();
        if (!selectedUserId) return alert("Scegli un player da aggiungere allo staff");
        try {
          await setRole({ data: { userId: selectedUserId, role: newRole as any, description: newDesc, sortOrder: 0 } });
          setSelectedUserId(""); setNewRole("helper"); setNewDesc("");
          qc.invalidateQueries({ queryKey: ["all-users"] });
          qc.invalidateQueries({ queryKey: ["staff"] });
        } catch (e: any) { alert(e.message); }
      }} className="cloud-card p-5 grid md:grid-cols-4 gap-2 items-end">
        <div className="md:col-span-4">
          <h2 className="text-xl font-extrabold">Aggiungi staff</h2>
        </div>
        <select required value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} className="px-3 py-2 rounded-md border border-input bg-white">
          <option value="">Scegli player</option>
          {(data ?? []).map((u: any) => <option key={u.id} value={u.id}>{u.username ?? u.email} · {u.email}</option>)}
        </select>
        <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="px-3 py-2 rounded-md border border-input bg-white">
          <option value="helper">helper</option><option value="moderator">moderator</option><option value="developer">developer</option><option value="admin">admin</option><option value="owner">owner</option>
        </select>
        <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Descrizione nella lista staff" className="px-3 py-2 rounded-md border border-input bg-white" />
        <button className="px-4 py-2 rounded-md bg-primary-gradient text-white font-bold">Aggiungi</button>
      </form>

      <p className="text-sm text-muted-foreground">Da qui puoi anche cambiare o togliere il rank a chi è già nella lista.</p>
      <div className="space-y-2">
        {(data ?? []).map((u: any) => (
          <UserRoleRow key={u.id} u={u} onSave={async (role, description, sortOrder) => {
            try { await setRole({ data: { userId: u.id, role, description, sortOrder } }); qc.invalidateQueries({ queryKey: ["all-users"] }); qc.invalidateQueries({ queryKey: ["staff"] }); }
            catch (e: any) { alert(e.message); }
          }} />
        ))}
      </div>
    </div>
  );
}

function UserRoleRow({ u, onSave }: { u: any; onSave: (role: any, desc: string, sort: number) => void }) {
  const [role, setRole] = useState(u.roles[0] ?? "player");
  const currentRole = u.roleDetails?.[0];
  const [desc, setDesc] = useState(currentRole?.description ?? "");
  const [sort] = useState(currentRole?.sort_order ?? 0);
  return (
    <div className="cloud-card p-3 grid md:grid-cols-5 gap-2 items-center">
      <div className="md:col-span-2">
        <p className="font-bold">{u.username ?? u.email}</p>
        <p className="text-xs text-muted-foreground">{u.email} · attuale: {u.roles.join(", ") || "—"}</p>
      </div>
      <select value={role} onChange={(e) => setRole(e.target.value)} className="px-2 py-1.5 rounded border border-input bg-white">
        <option value="player">player</option><option value="helper">helper</option><option value="moderator">moderator</option><option value="developer">developer</option><option value="admin">admin</option><option value="owner">owner</option>
      </select>
      <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descrizione (opz.)" className="px-2 py-1.5 rounded border border-input bg-white" />
      <button onClick={() => onSave(role, desc, sort)} className="px-3 py-1.5 rounded bg-primary text-primary-foreground font-bold">{role === "player" ? "Togli staff" : "Aggiorna"}</button>
    </div>
  );
}

function PlayersManager({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(listAllUsers);
  const resetPwd = useServerFn(resetPlayerPassword);
  const setEmail = useServerFn(updatePlayerEmail);
  const del = useServerFn(deletePlayer);
  const { data } = useQuery({ queryKey: ["all-users-p"], queryFn: () => list(), enabled: canEdit });

  if (!canEdit) return <p className="text-muted-foreground">Solo Owner e Admin possono gestire i player.</p>;
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Resetta password, cambia email o elimina account dei giocatori.</p>
      {(data ?? []).map((u: any) => (
        <div key={u.id} className="cloud-card p-3 flex flex-wrap gap-2 items-center justify-between">
          <div>
            <p className="font-bold">{u.username ?? u.email}</p>
            <p className="text-xs text-muted-foreground">{u.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={async () => {
              const p = prompt(`Nuova password per ${u.email}:`); if (!p) return;
              try { await resetPwd({ data: { userId: u.id, newPassword: p } }); alert("Password aggiornata"); } catch (e: any) { alert(e.message); }
            }} className="px-3 py-1.5 rounded bg-secondary font-bold text-sm">Reset password</button>
            <button onClick={async () => {
              const m = prompt(`Nuova email per ${u.email}:`, u.email); if (!m) return;
              try { await setEmail({ data: { userId: u.id, newEmail: m } }); qc.invalidateQueries({ queryKey: ["all-users-p"] }); alert("Email aggiornata"); } catch (e: any) { alert(e.message); }
            }} className="px-3 py-1.5 rounded bg-secondary font-bold text-sm">Cambia email</button>
            <button onClick={async () => {
              if (!confirm(`Eliminare ${u.email}?`)) return;
              try { await del({ data: { userId: u.id } }); qc.invalidateQueries({ queryKey: ["all-users-p"] }); } catch (e: any) { alert(e.message); }
            }} className="px-3 py-1.5 rounded bg-destructive text-destructive-foreground font-bold text-sm">Elimina</button>
          </div>
        </div>
      ))}
    </div>
  );
}
