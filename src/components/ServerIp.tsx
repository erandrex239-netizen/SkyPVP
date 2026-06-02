import { Copy } from "lucide-react";
import { useState } from "react";

export function ServerIp({ ip = "skypvp.it" }: { ip?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(ip);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="group inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-white/80 backdrop-blur border border-primary/20 shadow-sky font-mono text-lg font-bold text-foreground hover:bg-white transition"
    >
      <span className="text-gradient">{ip}</span>
      <Copy className="h-4 w-4 text-primary group-hover:scale-110 transition" />
      <span className={`text-xs font-sans font-semibold text-primary transition-opacity ${copied ? "opacity-100" : "opacity-0"}`}>copiato!</span>
    </button>
  );
}
