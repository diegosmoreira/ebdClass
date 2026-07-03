import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { classes, trimestres, professores, aulas, getProfessorNome } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/escalas/gerar")({ component: GerarEscala });

const steps = ["Requisitos", "Distribuição", "Confirmação"];

function GerarEscala() {
  const [step, setStep] = useState(0);
  const [classeId, setClasseId] = useState(classes[0].id);
  const [trimestreId, setTrimestreId] = useState(trimestres[0].id);

  const profsClasse = professores.filter(p => p.classes.includes(classeId) && p.situacao === "Ativo");
  const aulasTri = aulas.filter(a => a.trimestreId === trimestreId);
  const ok = profsClasse.length >= 2 && aulasTri.length === 13;

  // Distribuição automática (round-robin sobre profs)
  const dist = aulasTri.map((a, i) => ({
    ...a,
    professorId: profsClasse[i % Math.max(profsClasse.length, 1)]?.id ?? a.professorId,
  }));

  const cargaPorProf = profsClasse.map(p => ({
    professor: p,
    aulas: dist.filter(d => d.professorId === p.id),
  }));

  return (
    <div>
      <PageHeader title="Gerar escala" description="Assistente em 3 etapas para distribuir professores nas aulas." />

      <Card className="mb-6">
        <CardContent className="p-6">
          <ol className="flex items-center gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex flex-1 items-center gap-2">
                <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</div>
                <span className={`text-sm font-medium ${i === step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
                {i < steps.length - 1 && <div className={`h-px flex-1 ${i < step ? "bg-primary" : "bg-border"}`} />}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {step === 0 && (
        <Card>
          <CardHeader><CardTitle>Etapa 1 — Requisitos</CardTitle><CardDescription>Selecione a classe e o trimestre.</CardDescription></CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Classe</Label>
                <Select value={classeId} onValueChange={setClasseId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Trimestre</Label>
                <Select value={trimestreId} onValueChange={setTrimestreId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano} — {t.titulo}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className={`flex items-center gap-3 rounded-md border p-4 ${profsClasse.length >= 2 ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
                {profsClasse.length >= 2 ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <AlertCircle className="h-5 w-5 text-amber-600" />}
                <div><p className="text-sm font-medium">{profsClasse.length} professor(es) ativos</p><p className="text-xs text-muted-foreground">Mínimo recomendado: 2</p></div>
              </div>
              <div className={`flex items-center gap-3 rounded-md border p-4 ${aulasTri.length === 13 ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
                {aulasTri.length === 13 ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <AlertCircle className="h-5 w-5 text-amber-600" />}
                <div><p className="text-sm font-medium">{aulasTri.length} aulas no trimestre</p><p className="text-xs text-muted-foreground">Esperado: 13</p></div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button disabled={!ok} onClick={() => setStep(1)}><Wand2 className="mr-2 h-4 w-4" />Gerar distribuição<ArrowRight className="ml-2 h-4 w-4" /></Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Etapa 2 — Distribuição automática</CardTitle><CardDescription>Prévia da escala equilibrada por professor.</CardDescription></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Aula</TableHead><TableHead>Data</TableHead><TableHead>Professor</TableHead><TableHead>Distância</TableHead></TableRow></TableHeader>
                <TableBody>
                  {dist.map((a, i) => {
                    const prev = dist.slice(0, i).reverse().find(x => x.professorId === a.professorId);
                    const distancia = prev ? i - dist.indexOf(prev) : "-";
                    return (
                      <TableRow key={a.id}>
                        <TableCell>{a.numero}</TableCell>
                        <TableCell>{new Date(a.data).toLocaleDateString("pt-BR")}</TableCell>
                        <TableCell>{getProfessorNome(a.professorId)}</TableCell>
                        <TableCell><Badge variant="outline">{distancia}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cargaPorProf.map(({ professor, aulas: pAulas }) => (
              <Card key={professor.id}>
                <CardContent className="p-4">
                  <div className="mb-3 flex items-start justify-between">
                    <div>
                      <p className="font-medium">{professor.nome}</p>
                      <p className="text-xs text-muted-foreground">{professor.perfil}</p>
                    </div>
                    <Badge>{pAulas.length} aulas</Badge>
                  </div>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    {pAulas.map(a => (
                      <li key={a.id}>Aula {a.numero} — {new Date(a.data).toLocaleDateString("pt-BR")}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(0)}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Button>
            <Button onClick={() => setStep(2)}>Revisar<ArrowRight className="ml-2 h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <Card>
          <CardHeader><CardTitle>Etapa 3 — Resumo</CardTitle><CardDescription>Confirme a escala gerada.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">Classe</p><p className="text-lg font-medium">{classes.find(c => c.id === classeId)?.nome}</p></div>
              <div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">Trimestre</p><p className="text-lg font-medium">{trimestres.find(t => t.id === trimestreId)?.titulo}</p></div>
              <div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">Aulas atribuídas</p><p className="text-lg font-medium">{dist.length}</p></div>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Button>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => { setStep(0); toast.info("Geração cancelada"); }}>Cancelar</Button>
                <Button onClick={() => { toast.success("Escala confirmada com sucesso!"); setStep(0); }}>Confirmar escala</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
