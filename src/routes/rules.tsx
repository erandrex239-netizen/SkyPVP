import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/rules")({
  head: () => ({ meta: [{ title: "Regole · SkyPVP" }] }),
  component: RulesPage,
});

function RulesPage() {
  const { data } = useQuery({
    queryKey: ["rules"],
    queryFn: async () => {
      const { data } = await supabase.from("rules").select("*").order("category").order("sort_order");
      return data ?? [];
    },
  });

  const grouped = (data ?? []).reduce<Record<string, any[]>>((acc, r: any) => {
    (acc[r.category] ||= []).push(r);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-4xl text-center text-gradient mb-8">Regole</h1>
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, items]) => (
            <section key={cat} className="cloud-card p-6 shadow-sky/30">
              <h2 className="text-2xl font-extrabold text-primary">{cat}</h2>
              <ol className="mt-4 space-y-3 list-decimal pl-5">
                {items.map((r) => (
                  <li key={r.id}>
                    <span className="font-bold">{r.title}</span>
                    <p className="text-sm text-foreground/80">{r.content}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
