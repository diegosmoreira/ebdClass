import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { aulas, classes, professores, trimestres, getClasseNome, getProfessorNome, getLicaoTitulo } from "@/lib/mock-data";

export const Route = createFileRoute("/escalas/")({ component: EscalasPage });

function EscalasPage() {
  const [filterClasse, setFilterClasse] = useState("todas");
  const [filterProf, setFilterProf] = useState("todos");
  const [filterAno, setFilterAno] = useState("todos");
  const [filterTri, setFilterTri] = useState("todos");

  const escalasResumo = classes.map(c => ({
    classe: c,
    trimestre: trimestres[0],
    professores: professores.filter(p => p.classes.includes(c.id)),
    aulasCount: 13,
    status: "Publicada",
  }));

  const filteredResumo = escalasResumo.filter(e =>
    (filterClasse === "todas" || e.classe.id === filterClasse) &&
    (filterProf === "todos" || e.professores.some(p => p.id === filterProf))
  );

  const aulasView = aulas.filter(a =>
    (filterClasse === "todas" || a.classeId === filterClasse) &&
    (filterProf === "todos" || a.professorId === filterProf) &&
    (filterTri === "todos" || a.trimestreId === filterTri)
  );

  const anos = Array.from(new Set(trimestres.map(t => t.ano)));

  return (
    <div>
      <PageHeader title="Escalas" description="Consulte as escalas por classe, professor e trimestre." />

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
          <Select value={filterAno} onValueChange={setFilterAno}>
            <SelectTrigger><SelectValue placeholder="Ano" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {anos.map(a => <SelectItem key={a} value={String(a)}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTri} onValueChange={setFilterTri}>
            <SelectTrigger><SelectValue placeholder="Trimestre" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Classe</TableHead><TableHead>Trimestre</TableHead>
              <TableHead>Professor(es)</TableHead><TableHead>Aulas</TableHead><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filteredResumo.map(e => (
                <TableRow key={e.classe.id}>
                  <TableCell className="font-medium">{e.classe.nome}</TableCell>
                  <TableCell>{e.trimestre.numero}º/{e.trimestre.ano} — {e.trimestre.titulo}</TableCell>
                  <TableCell><div className="flex flex-wrap gap-1">{e.professores.map(p => <Badge key={p.id} variant="secondary">{p.nome}</Badge>)}</div></TableCell>
                  <TableCell>{e.aulasCount}</TableCell>
                  <TableCell><Badge>{e.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Tabs defaultValue="tabela">
        <TabsList>
          <TabsTrigger value="tabela">Tabela</TabsTrigger>
          <TabsTrigger value="calendario">Calendário</TabsTrigger>
          <TabsTrigger value="timeline">Linha do tempo</TabsTrigger>
        </TabsList>

        <TabsContent value="tabela">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Data</TableHead><TableHead>Nº</TableHead><TableHead>Lição</TableHead>
                  <TableHead>Professor</TableHead><TableHead>Classe</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {aulasView.map(a => (
                    <TableRow key={a.id}>
                      <TableCell>{new Date(a.data).toLocaleDateString("pt-BR")}</TableCell>
                      <TableCell>{a.numero}</TableCell>
                      <TableCell>{getLicaoTitulo(a.licaoId)}</TableCell>
                      <TableCell>{getProfessorNome(a.professorId)}</TableCell>
                      <TableCell>{getClasseNome(a.classeId)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendario">
          <Card><CardContent className="p-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
              {aulasView.map(a => (
                <div key={a.id} className="rounded-md border p-3 text-center">
                  <p className="text-2xl font-bold">{new Date(a.data).getDate()}</p>
                  <p className="text-xs uppercase text-muted-foreground">{new Date(a.data).toLocaleDateString("pt-BR", { month: "short" })}</p>
                  <p className="mt-2 truncate text-sm font-medium">{getProfessorNome(a.professorId)}</p>
                  <p className="truncate text-xs text-muted-foreground">Aula {a.numero}</p>
                </div>
              ))}
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card><CardContent className="p-6">
            <ol className="relative border-s-2 border-primary/20 pl-6">
              {aulasView.map(a => (
                <li key={a.id} className="mb-6 last:mb-0">
                  <div className="absolute -start-[9px] mt-1.5 h-4 w-4 rounded-full border-2 border-background bg-primary" />
                  <p className="text-xs text-muted-foreground">{new Date(a.data).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}</p>
                  <p className="font-medium">Aula {a.numero} — {getLicaoTitulo(a.licaoId)}</p>
                  <p className="text-sm text-muted-foreground">{getProfessorNome(a.professorId)} • {getClasseNome(a.classeId)}</p>
                </li>
              ))}
            </ol>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
