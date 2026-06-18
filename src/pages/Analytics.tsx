import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { BarChart3, TrendingUp, PieChart as PieIcon } from "lucide-react";

const COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e", "#64748b"];

export default function Analytics() {
  const { sistemas, eventos } = useStore();

  // Sistema usage by category
  const categoryCounts = sistemas.reduce<Record<string, number>>((acc, s) => {
    acc[s.categoria] = (acc[s.categoria] || 0) + 1;
    return acc;
  }, {});
  const categoryData = Object.entries(categoryCounts).map(([name, count]) => ({ name, count }));

  // Agenda completion over next 7 days
  const today = new Date();
  const agendaData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i - 3);
    const ds = d.toISOString().split("T")[0];
    const dayEvs = eventos.filter((e) => e.data === ds);
    const total = dayEvs.length;
    const concluidos = dayEvs.filter((e) => e.status === "concluido").length;
    return {
      dia: d.toLocaleDateString("pt-BR", { weekday: "short" }),
      total,
      concluidos,
    };
  });

  // Events by priority (pie)
  const prioridadeCounts = eventos.reduce<Record<string, number>>((acc, e) => {
    const labels: Record<string, string> = { alta: "Alta", media: "Média", baixa: "Baixa" };
    const label = labels[e.prioridade] || e.prioridade;
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(prioridadeCounts).map(([name, value]) => ({ name, value }));

  const totalEventos = eventos.length;
  const totalConcluidos = eventos.filter((e) => e.status === "concluido").length;
  const taxaConclusao = totalEventos > 0 ? Math.round((totalConcluidos / totalEventos) * 100) : 0;
  const sistemasOnline = sistemas.filter((s) => s.statusOnline).length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Visão geral de uso e produtividade</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total de eventos", value: totalEventos, sub: "no sistema" },
          { label: "Concluídos", value: totalConcluidos, sub: `${taxaConclusao}% taxa` },
          { label: "Sistemas online", value: sistemasOnline, sub: `de ${sistemas.length} total` },
          { label: "Taxa de conclusão", value: `${taxaConclusao}%`, sub: "agenda geral" },
        ].map((kpi, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{kpi.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{kpi.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart: systems by category */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 size={16} className="text-primary" />
              Sistemas por Categoria
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--popover-foreground))",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Sistemas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie chart: events by priority */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <PieIcon size={16} className="text-primary" />
              Eventos por Prioridade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--popover-foreground))",
                    fontSize: 12,
                  }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Line chart: agenda across days */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp size={16} className="text-primary" />
            Agenda — Últimos e Próximos Dias
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={agendaData} margin={{ top: 4, right: 20, left: -20, bottom: 0 }}>
              <XAxis dataKey="dia" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--popover-foreground))",
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="total" name="Total" stroke={COLORS[0]} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="concluidos" name="Concluídos" stroke={COLORS[2]} strokeWidth={2} dot={{ r: 4 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
