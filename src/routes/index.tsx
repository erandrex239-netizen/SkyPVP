import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Swords, Shield, Users, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ServerIp } from "@/components/ServerIp";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/skypvp-logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkyPVP — PvP nelle Nuvole" },
      { name: "description", content: "Server Minecraft PvP italiano. IP skypvp.it" },
    ],
  }),
  component: Home,
});

const features = [
  { icon: Swords, title: "PvP con armi", desc: "Combatti con armi da fuoco in una città sospesa tra le nuvole." },
  { icon: Users, title: "Community attiva", desc: "Unisciti a centinaia di player italiani ogni giorno." },
  { icon: Shield, title: "Staff dedicato", desc: "Un team che vigila, aiuta e organizza eventi continui." },
  { icon: Sparkles, title: "Mappe uniche", desc: "Città custom, kit bilanciati e modalità sempre fresche." },
];

function Home() {
  const { data: news } = useQuery({
    queryKey: ["news-home"],
    queryFn: async () => {
      const { data } = await supabase.from("news").select("id,title,content,created_at").eq("published", true).order("created_at", { ascending: false }).limit(3);
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="bg-hero">
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-24 text-center flex flex-col items-center">
          <img src={logo.url} alt="Logo SkyPVP" className="w-72 md:w-96 animate-float drop-shadow-2xl" />
          <h1 className="mt-6 text-5xl md:text-7xl text-gradient">SkyPVP</h1>
          <p className="mt-3 text-lg md:text-xl text-foreground/70 max-w-2xl">
            Combatti con armi nella città fra le nuvole. Sali, mira, vinci.
          </p>
          <div className="mt-8"><ServerIp /></div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/forum" className="px-5 py-2.5 rounded-xl bg-primary-gradient text-white font-bold shadow-sky">Vai al Forum</Link>
            <Link to="/staff" className="px-5 py-2.5 rounded-xl bg-white/80 text-foreground font-bold border border-border">Lo Staff</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl md:text-4xl text-center mb-10">Perché <span className="text-gradient">SkyPVP</span></h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f) => (
            <div key={f.title} className="cloud-card p-5 text-center shadow-sky/30">
              <div className="mx-auto w-12 h-12 rounded-xl bg-primary-gradient flex items-center justify-center text-white mb-3">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-3xl md:text-4xl">Ultime <span className="text-gradient">News</span></h2>
          <Link to="/news" className="text-primary font-bold hover:underline">Tutte →</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {(news ?? []).length === 0 && (
            <div className="cloud-card p-6 text-muted-foreground col-span-full text-center">Ancora nessuna news. Lo staff ne pubblicherà presto!</div>
          )}
          {(news ?? []).map((n) => (
            <article key={n.id} className="cloud-card p-5">
              <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleDateString("it-IT")}</p>
              <h3 className="text-lg font-extrabold mt-1">{n.title}</h3>
              <p className="text-sm text-foreground/80 mt-2 line-clamp-3 whitespace-pre-wrap">{n.content}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} SkyPVP · IP: <span className="font-mono font-bold text-foreground">skypvp.it</span>
      </footer>
    </div>
  );
}
