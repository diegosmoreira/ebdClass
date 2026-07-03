import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Eye, Repeat } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { aulas, classes, professores, trimestres, getClasseNome, getProfessorNome, getLicaoTitulo, getTrimestreTitulo, type Aula } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/aulas")({ component: AulasPage });

function statusVariant(s: Aula["status"]) {
  if (s === "Realizada") return "default";
  if (s === "Cancelada") return "destructive";
  if (s === "Troca Pendente") return "secondary";
  return "outline";
}

function AulasPage() {
  const [items] = useState<Aula[]>(aulas);
  const [filterClasse, setFilterClasse] = useState("todas");
  const [filterProf, setFilterProf] = useState("todos");
  const [filterTri, setFilterTri] = useState("todos");
  const [filterStatus, setFilterStatus] = useState("todos");

  const filtered = useMemo(() => items.filter(a =>
    (filterClasse === "todas" || a.classeId === filterClasse) &&
    (filterProf === "todos" || a.professorId === filterProf) &&
    (filterTri === "todos" || a.trimestreId === filterTri) &&
    (filterStatus === "todos" || a.status === filterStatus)
  ), [items, filterClasse, filterProf, filterTri, filterStatus]);

  return (
    <div>
      <PageHeader title="Aulas" description="Aulas do trimestre atual e passados." />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <Select value={filterClasse} onValueChange={setFilterClasse}>
            <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as classes</SelectItem>
              {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterProf} onValueChange={setFilterProf}>
            <SelectTrigger><SelectValue placeholder="Professor" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {professores.map(p => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTri} onValueChange={setFilterTri}>
            <SelectTrigger><SelectValue placeholder="Trimestre" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os trimestres</SelectItem>
              {trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="Agendada">Agendada</SelectItem>
              <SelectItem value="Realizada">Realizada</SelectItem>
              <SelectItem value="Cancelada">Cancelada</SelectItem>
              <SelectItem value="Troca Pendente">Troca Pendente</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Lição</TableHead>
                <TableHead>Professor</TableHead>
                <TableHead>Classe</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(a => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.numero}</TableCell>
                  <TableCell>{new Date(a.data).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell>{getLicaoTitulo(a.licaoId)}</TableCell>
                  <TableCell>{getProfessorNome(a.professorId)}</TableCell>
                  <TableCell>{getClasseNome(a.classeId)}</TableCell>
                  <TableCell><Badge variant={statusVariant(a.status)}>{a.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <DetalhesAula aula={a} />
                    <Button variant="ghost" size="icon" onClick={() => toast.info("Edição de aula")}><Pencil className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function DetalhesAula({ aula }: { aula: Aula }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Aula {aula.numero} — {getLicaoTitulo(aula.licaoId)}</DialogTitle>
          <DialogDescription>{new Date(aula.data).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-xs text-muted-foreground">Professor</p><p className="font-medium">{getProfessorNome(aula.professorId)}</p></div>
          <div><p className="text-xs text-muted-foreground">Classe</p><p className="font-medium">{getClasseNome(aula.classeId)}</p></div>
          <div><p className="text-xs text-muted-foreground">Trimestre</p><p className="font-medium">{getTrimestreTitulo(aula.trimestreId)}</p></div>
          <div><p className="text-xs text-muted-foreground">Status</p><Badge variant={statusVariant(aula.status)}>{aula.status}</Badge></div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Histórico de alterações</p>
          <ul className="space-y-2 rounded-md border p-3 text-xs">
            <li className="text-muted-foreground">• Aula criada — há 30 dias</li>
            <li className="text-muted-foreground">• Professor atribuído — há 25 dias</li>
            <li className="text-muted-foreground">• Sem alterações recentes</li>
          </ul>
        </div>
        <DialogFooter>
          <Button variant="outline"><Repeat className="mr-2 h-4 w-4" />Solicitar troca</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
