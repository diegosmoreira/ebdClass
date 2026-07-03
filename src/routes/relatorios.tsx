import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileBarChart2, Users, Calendar, ClipboardList, Download, Eye } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { classes, trimestres } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/relatorios")({ component: RelatoriosPage });

const reports = [
  { key: "classe", title: "Escala por classe", desc: "Escala completa de uma classe no trimestre.", icon: Users, tone: "text-blue-600 bg-blue-50" },
  { key: "geral", title: "Escala geral do trimestre", desc: "Todas as classes em um único documento.", icon: Calendar, tone: "text-emerald-600 bg-emerald-50" },
  { key: "profs", title: "Relatório de professores", desc: "Dados cadastrais e classes vinculadas.", icon: ClipboardList, tone: "text-violet-600 bg-violet-50" },
  { key: "carga", title: "Carga de aulas", desc: "Distribuição por professor no período.", icon: FileBarChart2, tone: "text-amber-600 bg-amber-50" },
];

function RelatoriosPage() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div>
      <PageHeader title="Relatórios" description="Gere e exporte relatórios em PDF ou Excel." />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {reports.map(r => (
          <Card key={r.key} className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => setActive(r.key)}>
            <CardContent className="p-6">
              <div className={`mb-4 grid h-10 w-10 place-items-center rounded-lg ${r.tone}`}><r.icon className="h-5 w-5" /></div>
              <h3 className="font-semibold">{r.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{r.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{reports.find(r => r.key === active)?.title}</DialogTitle>
            <DialogDescription>Configure os filtros e exporte o relatório.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2"><Label>Classe</Label>
              <Select defaultValue="todas"><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="todas">Todas</SelectItem>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label>Trimestre</Label>
              <Select defaultValue="todos"><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="todos">Todos</SelectItem>{trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label>Formato</Label>
              <Select defaultValue="pdf"><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="pdf">PDF</SelectItem><SelectItem value="excel">Excel</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => toast.info("Prévia aberta")}><Eye className="mr-2 h-4 w-4" />Visualizar</Button>
            <Button variant="outline" onClick={() => toast.success("Exportado em Excel")}><Download className="mr-2 h-4 w-4" />Excel</Button>
            <Button onClick={() => toast.success("Exportado em PDF")}><Download className="mr-2 h-4 w-4" />PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
