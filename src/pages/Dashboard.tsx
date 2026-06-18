import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Star,
  ExternalLink,
  Plus,
  Trash2,
  CalendarCheck,
  Activity,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Evento, Sistema } from "@/lib/mockData";

const prioridadeColor: Record<string, string> = {
  alta: "bg-red-500",
  media: "bg-yellow-500",
  baixa: "bg-green-500",
};

const statusLabel: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  concluido: { label: "Concluído", icon: <CheckCircle2 size={14} />, color: "text-green-500" },
  em_andamento: { label: "Em Andamento", icon: <Activity size={14} />, color: "text-blue-400" },
  nao_iniciado: { label: "Não Iniciado", icon: <Clock size={14} />, color: "text-muted-foreground" },
};

function formatTime(t: string) {
  return t;
}

function formatRelativeDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 60000);
  if (diff < 1) return "Agora mesmo";
  if (diff < 60) return `Há ${diff} min`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `Há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Há ${days} dia${days > 1 ? "s" : ""}`;
}

export default function Dashboard() {
  const { eventos, sistemas, observacoes, addObservacao, deleteObservacao, updateUltimoAcesso } = useStore();
  const [newNote, setNewNote] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const todayEvents = eventos.filter((e) => e.data === today).sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio));
  const concluidos = todayEvents.filter((e) => e.status === "concluido").length;
  const pendentes = todayEvents.filter((e) => e.status !== "concluido").length;
  const emAndamento = todayEvents.filter((e) => e.status === "em_andamento").length;

  const favSistemas = sistemas.filter((s) => s.favorito).slice(0, 6);
  const recentSistemas = [...sistemas]
    .sort((a, b) => new Date(b.ultimoAcesso).getTime() - new Date(a.ultimoAcesso).getTime())
    .slice(0, 4);

  const handleAddNote = () => {
    if (newNote.trim()) {
      addObservacao(newNote.trim());
      setNewNote("");
    }
  };

  const handleOpenSistema = (s: Sistema) => {
    updateUltimoAcesso(s.id);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <Badge variant="outline" className="text-xs px-3 py-1.5 border-primary/40 text-primary">
          Operações
        </Badge>
      </div>

      {/* Indicators Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="text-green-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{concluidos}</p>
              <p className="text-xs text-muted-foreground">Concluídas hoje</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <AlertCircle className="text-yellow-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{pendentes}</p>
              <p className="text-xs text-muted-foreground">Pendências</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <CalendarCheck className="text-primary" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{emAndamento}</p>
              <p className="text-xs text-muted-foreground">Em andamento</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's agenda */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <CalendarCheck size={16} className="text-primary" />
                Agenda do Dia
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {todayEvents.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Nenhum evento hoje.</p>
              )}
              {todayEvents.map((ev: Evento) => {
                const st = statusLabel[ev.status];
                return (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border bg-background/40 hover:bg-accent/30 transition-colors"
                    data-testid={`event-card-${ev.id}`}
                  >
                    <div className={cn("w-1 rounded-full self-stretch min-h-8 flex-shrink-0", prioridadeColor[ev.prioridade])} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{ev.titulo}</p>
                        <span className={cn("flex items-center gap-1 text-xs flex-shrink-0", st.color)}>
                          {st.icon}
                          {st.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground">{formatTime(ev.horarioInicio)} – {formatTime(ev.horarioFim)}</span>
                        {ev.local && <span className="text-xs text-muted-foreground truncate">{ev.local}</span>}
                      </div>
                      {ev.responsavel && (
                        <p className="text-xs text-muted-foreground mt-0.5">Resp: {ev.responsavel}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Favorite systems */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Star size={16} className="text-primary" />
                Atalhos Rápidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {favSistemas.map((s: Sistema) => (
                  <button
                    key={s.id}
                    onClick={() => handleOpenSistema(s)}
                    data-testid={`shortcut-sistema-${s.id}`}
                    className="flex items-center gap-2 p-3 rounded-lg border border-border bg-background/40 hover:bg-accent/40 transition-colors text-left group"
                  >
                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Layers size={14} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{s.nome}</p>
                      <p className="text-xs text-muted-foreground truncate">{s.categoria}</p>
                    </div>
                    <ExternalLink size={12} className="ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Observações */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Observações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Nova observação..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="min-h-0 h-16 text-sm resize-none"
                  data-testid="input-new-note"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleAddNote();
                  }}
                />
              </div>
              <Button size="sm" className="w-full" onClick={handleAddNote} data-testid="button-add-note">
                <Plus size={14} className="mr-1" /> Adicionar
              </Button>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {observacoes.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">Nenhuma observação.</p>
                )}
                {observacoes.map((o) => (
                  <div key={o.id} className="p-2.5 rounded-md border border-border bg-background/40 group relative" data-testid={`note-${o.id}`}>
                    <p className="text-sm text-foreground pr-5">{o.texto}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatRelativeDate(o.criadaEm)}</p>
                    <button
                      onClick={() => deleteObservacao(o.id)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                      data-testid={`button-delete-note-${o.id}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent systems */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock size={16} className="text-primary" />
                Acessados Recentemente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentSistemas.map((s: Sistema) => (
                <button
                  key={s.id}
                  onClick={() => handleOpenSistema(s)}
                  data-testid={`recent-sistema-${s.id}`}
                  className="w-full flex items-center gap-3 p-2.5 rounded-md hover:bg-accent/40 transition-colors text-left"
                >
                  <div className={cn("w-2 h-2 rounded-full flex-shrink-0", s.statusOnline ? "bg-green-500" : "bg-red-400")} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{s.nome}</p>
                    <p className="text-xs text-muted-foreground truncate">{formatRelativeDate(s.ultimoAcesso)}</p>
                  </div>
                  <ExternalLink size={12} className="text-muted-foreground flex-shrink-0" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
