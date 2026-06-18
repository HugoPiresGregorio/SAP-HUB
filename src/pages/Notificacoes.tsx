import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCheck, Trash2, Calendar, RefreshCw, MessageSquare, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { Notificacao } from "@/lib/mockData";

type Tipo = Notificacao["tipo"] | "todos";

const tipoInfo: Record<Notificacao["tipo"], { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  evento: { label: "Evento", icon: <Calendar size={14} />, color: "text-blue-400", bg: "bg-blue-500/10" },
  mudanca: { label: "Mudança", icon: <RefreshCw size={14} />, color: "text-yellow-400", bg: "bg-yellow-500/10" },
  comentario: { label: "Comentário", icon: <MessageSquare size={14} />, color: "text-purple-400", bg: "bg-purple-500/10" },
  sistema: { label: "Sistema", icon: <Wifi size={14} />, color: "text-teal-400", bg: "bg-teal-500/10" },
};

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diff < 1) return "Agora";
  if (diff < 60) return `${diff}m`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default function Notificacoes() {
  const { notificacoes, marcarNotificacaoLida, marcarTodasLidas, limparNotificacoes } = useStore();
  const [filtro, setFiltro] = useState<Tipo>("todos");

  const unread = notificacoes.filter((n) => !n.lida).length;

  const filtered = notificacoes.filter((n) => {
    if (filtro === "todos") return true;
    return n.tipo === filtro;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notificações</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unread > 0 ? `${unread} não lida${unread > 1 ? "s" : ""}` : "Todas lidas"}
          </p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button variant="outline" size="sm" onClick={marcarTodasLidas} data-testid="button-mark-all-read">
              <CheckCheck size={14} className="mr-1.5" />
              Marcar todas como lidas
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={limparNotificacoes}
            className="text-destructive border-destructive/30 hover:bg-destructive/10"
            data-testid="button-clear-notifications"
          >
            <Trash2 size={14} className="mr-1.5" />
            Limpar
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["todos", "evento", "sistema", "mudanca", "comentario"] as Tipo[]).map((t) => (
          <button
            key={t}
            onClick={() => setFiltro(t)}
            data-testid={`filter-notificacao-${t}`}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize",
              filtro === t
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            {t === "todos" ? "Todos" : tipoInfo[t as Notificacao["tipo"]].label}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Bell size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Nenhuma notificação.</p>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((n: Notificacao) => {
          const info = tipoInfo[n.tipo];
          return (
            <Card
              key={n.id}
              className={cn(
                "border-border transition-all cursor-pointer",
                !n.lida ? "bg-card border-primary/20" : "bg-card/60 opacity-80"
              )}
              onClick={() => !n.lida && marcarNotificacaoLida(n.id)}
              data-testid={`notification-${n.id}`}
            >
              <CardContent className="p-4 flex items-start gap-3">
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", info.bg)}>
                  <span className={info.color}>{info.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{n.titulo}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">{timeAgo(n.criadaEm)}</span>
                      {!n.lida && (
                        <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.mensagem}</p>
                  <Badge variant="outline" className={cn("mt-2 text-xs border", info.bg, info.color)}>
                    {info.label}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
