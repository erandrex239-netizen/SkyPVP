import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/news")({
  head: () => ({ meta: [{ title: "News · SkyPVP" }] }),
  component: NewsPage,
});

function NewsPage() {
  const { data } = useQuery({
    queryKey: ["news"],
    queryFn: async () => {
      const { data } = await supabase.from("news").select("*").eq("published", true).order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-4xl text-center text-gradient mb-8">News</h1>
        <div className="space-y-4">
          {(data ?? []).length === 0 && <p className="text-center text-muted-foreground">Nessuna news pubblicata.</p>}
          {(data ?? []).map((n: any) => (
            <article key={n.id} className="cloud-card p-6 shadow-sky/30">
              <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString("it-IT")}</p>
              <h2 className="text-2xl font-extrabold mt-1">{n.title}</h2>
              <p className="mt-3 whitespace-pre-wrap text-foreground/85">{n.content}</p>
              {n.image_url && <img src={n.image_url} alt={n.title} className="mt-4 w-full max-h-96 object-cover rounded-lg" />}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
