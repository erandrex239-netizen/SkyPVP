import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/skypvp-logo.png.asset.json";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Accedi · SkyPVP" }] }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { username: username || email.split("@")[0] }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
      }
      nav({ to: "/" });
    } catch (e: any) {
      setErr(e.message ?? "Errore");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-md mx-auto px-6 py-16">
        <div className="cloud-card p-8 shadow-sky text-center">
          <img src={logo.url} alt="SkyPVP" className="w-24 mx-auto" />
          <h1 className="text-3xl text-gradient mt-2">{mode === "login" ? "Accedi" : "Registrati"}</h1>
          <p className="text-sm text-muted-foreground mt-1">Player & Staff · SkyPVP</p>
          <form onSubmit={submit} className="mt-6 space-y-3 text-left">
            {mode === "signup" && (
              <div>
                <label className="text-sm font-bold">Username Minecraft</label>
                <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={32}
                  className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-white" />
              </div>
            )}
            <div>
              <label className="text-sm font-bold">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-white" />
            </div>
            <div>
              <label className="text-sm font-bold">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={4}
                className="w-full mt-1 px-3 py-2 rounded-md border border-input bg-white" />
            </div>
            {err && <p className="text-sm text-destructive font-semibold">{err}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-md bg-primary-gradient text-white font-bold shadow-sky disabled:opacity-50">
              {loading ? "..." : mode === "login" ? "Accedi" : "Crea account"}
            </button>
          </form>
          <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="mt-4 text-sm text-primary font-bold hover:underline">
            {mode === "login" ? "Non hai un account? Registrati" : "Hai già un account? Accedi"}
          </button>
        </div>
      </div>
    </div>
  );
}
