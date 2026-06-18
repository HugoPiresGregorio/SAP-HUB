import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  CheckCircle2,
  Activity,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Evento, Prioridade, StatusEvento } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

type ViewMode = "dia" | "semana" | "mes";

const prioridadeColors: Record<Prioridade, string> = {
  alta: "border-l-red-500 bg-red-500/10",
  media: "border-l-yellow-500 bg-yellow-500/10",
  baixa: "border-l-green-500 bg-green-500/10",
};

const prioridadeDot: Record<Prioridade, string> = {
  alta: "bg-red-500",
  media: "bg-yellow-500",
  baixa: "bg-green-500",
};

const statusMap: Record<StatusEvento, { label: string; icon: React.ReactNode; color: string }> = {
  nao_iniciado: { label: "Não Iniciado", icon: <Clock size={12} />, color: "text-muted-foreground" },
  em_andamento: { label: "Em Andamento", icon: <Activity size={12} />, color: "text-blue-400" },
  concluido: { label: "Concluído", icon: <CheckCircle2 size={12} />, color: "text-green-500" },
};

const DAYS_OF_WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function isoDate(d: Date) {
  return d.toISOString().split("T")[0];
}

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function startOfWeek(d: Date) {
  const r = new Date(d);
  r.setDate(d.getDate() - d.getDay());
  return r;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

const emptyForm = (): Omit<Evento, "id"> => ({
  titulo: "",
  data: isoDate(new Date()),
  horarioInicio: "09:00",
  horarioFim: "10:00",
  local: "",
  responsavel: "",
  prioridade: "media",
  status: "nao_iniciado",
  observacoes: "",
});

export default function Agenda() {
  const { eventos, addEvento, updateEvento, deleteEvento } = useStore();
  const { toast } = useToast();
  const [view, setView] = useState<ViewMode>("semana");
  const [cursor, setCursor] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(isoDate(new Date()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Evento, "id">>(emptyForm());

  /* ---- navigation ---- */
  const navigate = (dir: 1 | -1) => {
    const d = new Date(cursor);
    if (view === "dia") d.setDate(d.getDate() + dir);
    else if (view === "semana") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setCursor(d);
    if (view === "dia") setSelectedDate(isoDate(d));
  };

  /* ---- date range for header ---- */
  const headerLabel = () => {
    if (view === "dia") return cursor.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (view === "semana") {
      const s = startOfWeek(cursor);
      const e = addDays(s, 6);
      return `${s.getDate()} ${MONTHS[s.getMonth()].slice(0, 3)} – ${e.getDate()} ${MONTHS[e.getMonth()].slice(0, 3)} ${e.getFullYear()}`;
    }
    return `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
  };

  /* ---- modal helpers ---- */
  const openCreate = (date?: string) => {
    setEditingId(null);
    setForm({ ...emptyForm(), data: date ?? isoDate(new Date()) });
    setModalOpen(true);
  };

  const openEdit = (ev: Evento) => {
    setEditingId(ev.id);
    const { id, ...rest } = ev;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.titulo.trim()) {
      toast({ title: "Título obrigatório", description: "Informe um título para o evento.", variant: "destructive" });
      return;
    }
    if (editingId) {
      updateEvento(editingId, form);
      toast({ title: "Evento atualizado" });
    } else {
      addEvento(form);
      toast({ title: "Evento criado" });
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteEvento(id);
    toast({ title: "Evento removido" });
  };

  const handleStatusCycle = (ev: Evento) => {
    const cycle: StatusEvento[] = ["nao_iniciado", "em_andamento", "concluido"];
    const next = cycle[(cycle.indexOf(ev.status) + 1) % cycle.length];
    updateEvento(ev.id, { status: next });
  };

  /* ---- event card ---- */
  const EventCard = ({ ev }: { ev: Evento }) => {
    const st = statusMap[ev.status];
    return (
      <div
        className={cn(
          "p-3 rounded-md border-l-4 mb-2 group transition-all hover:shadow-sm",
          prioridadeColors[ev.prioridade]
        )}
        data-testid={`agenda-event-${ev.id}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{ev.titulo}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-muted-foreground">{ev.horarioInicio}–{ev.horarioFim}</span>
              {ev.local && <span className="text-xs text-muted-foreground">· {ev.local}</span>}
            </div>
            {ev.responsavel && <p className="text-xs text-muted-foreground mt-0.5">Resp: {ev.responsavel}</p>}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => handleStatusCycle(ev)}
              className={cn("flex items-center gap-1 text-xs px-2 py-1 rounded-full border border-border hover:bg-accent/40 transition-colors flex-shrink-0", st.color)}
              data-testid={`button-status-${ev.id}`}
            >
              {st.icon}
              <span className="hidden sm:inline">{st.label}</span>
            </button>
            <button
              onClick={() => openEdit(ev)}
              className="p-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-all"
              data-testid={`button-edit-event-${ev.id}`}
            >
              <Pencil size={12} />
            </button>
            <button
              onClick={() => handleDelete(ev.id)}
              className="p-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
              data-testid={`button-delete-event-${ev.id}`}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        {ev.observacoes && (
          <p className="text-xs text-muted-foreground mt-1 italic line-clamp-1">{ev.observacoes}</p>
        )}
      </div>
    );
  };

  /* ---- DIA view ---- */
  const DiaView = () => {
    const dayEvs = eventos
      .filter((e) => e.data === selectedDate)
      .sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio));
    return (
      <div className="space-y-2">
        {dayEvs.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <CalendarDays size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhum evento neste dia.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => openCreate(selectedDate)}>
              <Plus size={13} className="mr-1" /> Criar evento
            </Button>
          </div>
        )}
        {dayEvs.map((ev) => <EventCard key={ev.id} ev={ev} />)}
      </div>
    );
  };

  /* ---- SEMANA view ---- */
  const SemanaView = () => {
    const start = startOfWeek(cursor);
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    return (
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const ds = isoDate(d);
          const isToday = ds === isoDate(new Date());
          const dayEvs = eventos.filter((e) => e.data === ds).sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio));
          return (
            <div key={ds} className="min-w-0">
              <div
                className={cn(
                  "text-center mb-2 py-1.5 rounded-md cursor-pointer select-none",
                  isToday ? "bg-primary text-primary-foreground" : "hover:bg-accent/40"
                )}
                onClick={() => { setSelectedDate(ds); setView("dia"); }}
              >
                <p className="text-xs font-medium text-current/70">{DAYS_OF_WEEK[d.getDay()]}</p>
                <p className="text-sm font-bold">{d.getDate()}</p>
              </div>
              <div className="space-y-1 overflow-y-auto max-h-96">
                {dayEvs.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className={cn(
                      "p-1.5 rounded text-xs border-l-2 cursor-pointer hover:opacity-80 transition-opacity truncate",
                      prioridadeColors[ev.prioridade]
                    )}
                    onClick={() => { setSelectedDate(ds); setView("dia"); }}
                    title={ev.titulo}
                  >
                    <span className="font-medium">{ev.horarioInicio}</span> {ev.titulo}
                  </div>
                ))}
                {dayEvs.length > 4 && (
                  <p className="text-xs text-muted-foreground text-center">+{dayEvs.length - 4}</p>
                )}
                <button
                  className="w-full text-xs text-muted-foreground hover:text-foreground py-0.5 transition-colors"
                  onClick={() => openCreate(ds)}
                >
                  <Plus size={10} className="inline" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  /* ---- MES view ---- */
  const MesView = () => {
    const first = startOfMonth(cursor);
    const startDay = first.getDay();
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = [
      ...Array(startDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    return (
      <div>
        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <div key={i} className="h-20" />;
            const ds = isoDate(d);
            const isToday = ds === isoDate(new Date());
            const dayEvs = eventos.filter((e) => e.data === ds);
            return (
              <div
                key={ds}
                className={cn(
                  "h-20 p-1.5 rounded-md border border-border/40 cursor-pointer hover:bg-accent/30 transition-colors overflow-hidden",
                  isToday && "border-primary bg-primary/5"
                )}
                onClick={() => { setSelectedDate(ds); setCursor(d); setView("dia"); }}
              >
                <p className={cn("text-xs font-bold mb-0.5", isToday ? "text-primary" : "text-foreground")}>{d.getDate()}</p>
                {dayEvs.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="flex items-center gap-1 overflow-hidden mb-0.5">
                    <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", prioridadeDot[ev.prioridade])} />
                    <span className="text-xs text-muted-foreground truncate">{ev.titulo}</span>
                  </div>
                ))}
                {dayEvs.length > 3 && <p className="text-xs text-muted-foreground">+{dayEvs.length - 3}</p>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ---- render ---- */
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agenda Inteligente</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{eventos.length} eventos no sistema</p>
        </div>
        <Button onClick={() => openCreate()} data-testid="button-new-event">
          <Plus size={14} className="mr-1.5" /> Novo Evento
        </Button>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          {/* View tabs + navigation */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-1">
              {(["dia", "semana", "mes"] as ViewMode[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  data-testid={`tab-view-${v}`}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize",
                    view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                  )}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} data-testid="button-nav-prev">
                <ChevronLeft size={16} />
              </Button>
              <span className="text-sm font-medium text-foreground min-w-0 text-center px-1 capitalize">{headerLabel()}</span>
              <Button variant="ghost" size="icon" onClick={() => navigate(1)} data-testid="button-nav-next">
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {view === "dia" && <DiaView />}
          {view === "semana" && <SemanaView />}
          {view === "mes" && <MesView />}
        </CardContent>
      </Card>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-testid="modal-event">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Evento" : "Novo Evento"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="titulo">Título *</Label>
              <Input
                id="titulo"
                value={form.titulo}
                onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
                placeholder="Título do evento"
                data-testid="input-event-titulo"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="data">Data</Label>
                <Input
                  id="data"
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm((f) => ({ ...f, data: e.target.value }))}
                  data-testid="input-event-data"
                />
              </div>
              <div className="space-y-1">
                <Label>Prioridade</Label>
                <Select
                  value={form.prioridade}
                  onValueChange={(v) => setForm((f) => ({ ...f, prioridade: v as Prioridade }))}
                >
                  <SelectTrigger data-testid="select-event-prioridade">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="baixa">Baixa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="inicio">Início</Label>
                <Input
                  id="inicio"
                  type="time"
                  value={form.horarioInicio}
                  onChange={(e) => setForm((f) => ({ ...f, horarioInicio: e.target.value }))}
                  data-testid="input-event-inicio"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="fim">Fim</Label>
                <Input
                  id="fim"
                  type="time"
                  value={form.horarioFim}
                  onChange={(e) => setForm((f) => ({ ...f, horarioFim: e.target.value }))}
                  data-testid="input-event-fim"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="local">Local</Label>
              <Input
                id="local"
                value={form.local}
                onChange={(e) => setForm((f) => ({ ...f, local: e.target.value }))}
                placeholder="Sala / Link"
                data-testid="input-event-local"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="responsavel">Responsável</Label>
              <Input
                id="responsavel"
                value={form.responsavel}
                onChange={(e) => setForm((f) => ({ ...f, responsavel: e.target.value }))}
                placeholder="Nome do responsável"
                data-testid="input-event-responsavel"
              />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm((f) => ({ ...f, status: v as StatusEvento }))}
              >
                <SelectTrigger data-testid="select-event-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nao_iniciado">Não Iniciado</SelectItem>
                  <SelectItem value="em_andamento">Em Andamento</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="obs">Observações</Label>
              <Textarea
                id="obs"
                value={form.observacoes}
                onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
                placeholder="Notas adicionais..."
                className="min-h-0 h-20 resize-none"
                data-testid="textarea-event-obs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} data-testid="button-cancel-event">Cancelar</Button>
            <Button onClick={handleSave} data-testid="button-save-event">
              {editingId ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
