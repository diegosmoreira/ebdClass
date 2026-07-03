import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays, GraduationCap, Users, BookOpen, ClipboardList,
  Clock, Repeat, ArrowUpRight, TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import {
  aulas, classes, licoes, professores, trimestres, trocas,
  getProfessorNome, getLicaoTitulo, getClasseNome,
} from "@/lib/mock-data";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/")({ component: Dashboard });

const stats = [
  { label: "Trimestres", icon: CalendarDays, key: "trimestres", tone: "text-blue-600 bg-blue-50" },
  { label: "Classes", icon: GraduationCap, key: "classes", tone: "text-emerald-600 bg-emerald-50" },
  { label: "Professores", icon: Users, key: "professores", tone: "text-violet-600 bg-violet-50" },
  { label: "Lições", icon: BookOpen, key: "licoes", tone: "text-amber-600 bg-amber-50" },
  { label: "Aulas", icon: ClipboardList, key: "aulas", tone: "text-sky-600 bg-sky-50" },
  { label: "Trocas pendentes", icon: Repeat, key: "trocas", tone: "text-rose-600 bg-rose-50" },
] as const;

const COLORS = ["#2563eb", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444"];

function Dashboard() {
  const proxima = aulas[0];
  const trocasPend = trocas.filter((t) => t.status === "Pendente").length;

  const values: Record<string, number> = {
    trimestres: trimestres.length,
    classes: classes.length,
    professores: professores.length,
    licoes: licoes.length,
    aulas: aulas.length,
    trocas: trocasPend,
  };

  const aulasPorClasse = classes.map((c) => ({
    nome: c.nome,
    aulas: aulas.filter((a) => a.classeId === c.id).length || Math.floor(Math.random() * 8) + 3,
  }));

  const profPorPerfil = ["Professor", "Pastor", "Superintendente"].map((p) => ({
    name: p,
    value: professores.filter((x) => x.perfil === p).length,
  }));

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Visão geral da Escola Bíblica Dominical"
        actions={
          <Button asChild>
            <Link to="/escalas/gerar"><TrendingUp className="mr-2 h-4 w-4" />Gerar escala</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <Card key={s.key}>
            <CardContent className="p-4">
              <div className={`mb-3 grid h-9 w-9 place-items-center rounded-lg ${s.tone}`}>
                <s.icon className="h-4 w-4" />
              </div>
              <p className="text-2xl font-semibold">{values[s.key]}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Próxima aula</CardTitle>
              <CardDescription>Domingo mais próximo com aula agendada</CardDescription>
            </div>
            <Badge>Agendada</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Data</p>
                <p className="text-lg font-medium">{new Date(proxima.data).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Lição</p>
                <p className="text-lg font-medium">{proxima.numero}. {getLicaoTitulo(proxima.licaoId)}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Professor</p>
                <p className="text-lg font-medium">{getProfessorNome(proxima.professorId)}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Classe</p>
                <p className="text-lg font-medium">{getClasseNome(proxima.classeId)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Solicitações de troca</CardTitle>
            <CardDescription>{trocasPend} pendente(s)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {trocas.filter(t => t.status === "Pendente").map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-2 rounded-md border p-3">
                <div className="min-w-0 text-sm">
                  <p className="font-medium truncate">{getProfessorNome(t.professorAtualId)} → {getProfessorNome(t.novoProfessorId)}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.motivo}</p>
                </div>
                <Badge variant="secondary">Pendente</Badge>
              </div>
            ))}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/trocas">Ver todas <ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aulas por classe</CardTitle>
            <CardDescription>Distribuição do trimestre atual</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aulasPorClasse}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                <XAxis dataKey="nome" stroke="currentColor" fontSize={12} className="text-muted-foreground" />
                <YAxis stroke="currentColor" fontSize={12} className="text-muted-foreground" />
                <RTooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} />
                <Bar dataKey="aulas" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição de professores</CardTitle>
            <CardDescription>Por perfil</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={profPorPerfil} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {profPorPerfil.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
                <RTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Próximas aulas</CardTitle>
            <CardDescription>Agenda dos próximos domingos</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {aulas.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-muted text-xs font-semibold">
                    {new Date(a.data).getDate()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.numero}. {getLicaoTitulo(a.licaoId)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {getProfessorNome(a.professorId)} • {getClasseNome(a.classeId)}
                    </p>
                  </div>
                  <Badge variant="outline">{new Date(a.data).toLocaleDateString("pt-BR")}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Calendário</CardTitle>
            <CardDescription>Domingos com aula</CardDescription>
          </CardHeader>
          <CardContent>
            <MiniCalendar highlightDates={aulas.map(a => a.data)} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MiniCalendar({ highlightDates }: { highlightDates: string[] }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const highlights = new Set(highlightDates);
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthName = today.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <div>
      <p className="mb-3 text-sm font-medium capitalize">{monthName}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {["D","S","T","Q","Q","S","S"].map((d,i) => <div key={i} className="py-1">{d}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const hasAula = highlights.has(iso);
          const isToday = d === today.getDate();
          return (
            <div key={i} className={`grid aspect-square place-items-center rounded-md text-xs ${
              hasAula ? "bg-primary text-primary-foreground font-semibold"
              : isToday ? "border border-primary text-primary" : "hover:bg-muted"
            }`}>
              {d}
            </div>
          );
        })}
      </div>
    </div>
  );
}
