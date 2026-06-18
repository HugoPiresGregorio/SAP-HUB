import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star, ExternalLink, Search, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sistema } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

const CATEGORIAS = ["Todos", "Financeiro", "RH", "Operações", "Atendimento", "Comercial", "Documentação"];

const categoriaColor: Record<string, string> = {
  Financeiro: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  RH: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Operações: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Atendimento: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  Comercial: "bg-green-500/10 text-green-400 border-green-500/20",
  Documentação: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

function formatRelativeDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 60000);
  if (diff < 60) return `${diff} min atrás`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `${hours}h atrás`;
  const days = Math.floor(hours / 24);
  return `${days} dia${days > 1 ? "s" : ""} atrás`;
}

export default function Sistemas() {
  const { sistemas, toggleFavoritoSistema, updateUltimoAcesso } = useStore();
  const { toast } = useToast();
  const [categoria, setCategoria] = useState("Todos");
  const [search, setSearch] = useState("");

  const filtered = sistemas.filter((s) => {
    const matchCat = categoria === "Todos" || s.categoria === categoria;
    const q = search.toLowerCase();
    const matchSearch = !q || s.nome.toLowerCase().includes(q) || s.descricao.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const handleOpen = (s: Sistema) => {
    updateUltimoAcesso(s.id);
    toast({
      title: `Abrindo ${s.nome}`,
      description: s.statusOnline ? "Conectando ao sistema..." : "Sistema indisponível no momento.",
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hub de Sistemas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{sistemas.length} sistemas integrados</p>
        </div>
        <Badge variant="outline" className="px-3 py-1.5 text-xs border-primary/40 text-primary">
          {sistemas.filter((s) => s.statusOnline).length} online
        </Badge>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar sistemas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search-sistemas"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIAS.map((c) => (
          <button
            key={c}
            onClick={() => setCategoria(c)}
            data-testid={`tab-categoria-${c}`}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
              categoria === c
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Layers size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Nenhum sistema encontrado.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s: Sistema) => (
          <Card
            key={s.id}
            className="border-border bg-card hover:border-primary/30 transition-all hover:shadow-md group"
            data-testid={`card-sistema-${s.id}`}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Layers size={16} className="text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{s.nome}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", s.statusOnline ? "bg-green-500" : "bg-red-400")} />
                      <span className={cn("text-xs", s.statusOnline ? "text-green-500" : "text-red-400")}>
                        {s.statusOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleFavoritoSistema(s.id)}
                  data-testid={`button-favorito-${s.id}`}
                  className="flex-shrink-0 p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    size={16}
                    className={cn(s.favorito ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground")}
                  />
                </button>
              </div>

              <p className="text-xs text-muted-foreground line-clamp-2">{s.descricao}</p>

              <div className="flex items-center justify-between">
                <Badge variant="outline" className={cn("text-xs border", categoriaColor[s.categoria] ?? "")}>
                  {s.categoria}
                </Badge>
                <span className="text-xs text-muted-foreground">{formatRelativeDate(s.ultimoAcesso)}</span>
              </div>

              <Button
                size="sm"
                className="w-full"
                variant={s.statusOnline ? "default" : "outline"}
                onClick={() => handleOpen(s)}
                data-testid={`button-open-sistema-${s.id}`}
              >
                <ExternalLink size={13} className="mr-1.5" />
                Abrir
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
