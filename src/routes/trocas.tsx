import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Repeat, Check, X, Send } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { aulas, professores, trocas as initial, getProfessorNome, getLicaoTitulo, type Troca } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/trocas")({ component: TrocasPage });

function TrocasPage() {
  const [items, setItems] = useState<Troca[]>(initial);
  const [aulaSel, setAulaSel] = useState(aulas[0].id);
  const [profSel, setProfSel] = useState(professores[1].id);
  const [motivo, setMotivo] = useState("");
  const [open, setOpen] = useState(false);

  const minhasAulas = aulas.slice(0, 5);
  const recebidas = items.filter(t => t.novoProfessorId === "p2" && t.status === "Pendente");
  const pendentes = items.filter(t => t.status === "Pendente");

  const solicitar = () => {
    const nova: Troca = {
      id: `tr${Date.now()}`,
      aulaId: aulaSel,
      professorAtualId: "p1",
      novoProfessorId: profSel,
      motivo,
      status: "Pendente",
      data: new Date().toISOString().slice(0, 10),
    };
    setItems([nova, ...items]);
    setOpen(false);
    setMotivo("");
    toast.success("Solicitação enviada");
  };

  return (
    <div>
      <PageHeader title="Troca de aulas" description="Solicite trocas, responda a pedidos e aprove como administrador." />

      <Tabs defaultValue="professor">
        <TabsList>
          <TabsTrigger value="professor">Minhas aulas</TabsTrigger>
          <TabsTrigger value="recebidas">Recebidas</TabsTrigger>
          <TabsTrigger value="admin">Administrador</TabsTrigger>
        </TabsList>

        <TabsContent value="professor">
          <Card>
            <CardHeader>
              <CardTitle>Minhas aulas</CardTitle>
              <CardDescription>Solicite troca de uma das suas aulas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {minhasAulas.map(a => (
                <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">Aula {a.numero} — {getLicaoTitulo(a.licaoId)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(a.data).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setAulaSel(a.id)}><Repeat className="mr-2 h-4 w-4" />Solicitar troca</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Solicitar troca de aula</DialogTitle>
                        <DialogDescription>Escolha o professor destinatário e escreva o motivo.</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4">
                        <div className="grid gap-2">
                          <Label>Aula</Label>
                          <Select value={aulaSel} onValueChange={setAulaSel}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {minhasAulas.map(x => <SelectItem key={x.id} value={x.id}>Aula {x.numero} — {new Date(x.data).toLocaleDateString("pt-BR")}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Professor destinatário</Label>
                          <Select value={profSel} onValueChange={setProfSel}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>{professores.filter(p => p.id !== "p1").map(p => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2"><Label>Mensagem</Label><Textarea rows={4} value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Explique o motivo da troca" /></div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                        <Button onClick={solicitar} disabled={!motivo.trim()}><Send className="mr-2 h-4 w-4" />Enviar</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recebidas">
          <Card>
            <CardHeader><CardTitle>Solicitações recebidas</CardTitle><CardDescription>Você tem {recebidas.length} pedido(s).</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {recebidas.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Nenhum pedido recebido.</p>
              ) : recebidas.map(t => (
                <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">De {getProfessorNome(t.professorAtualId)}</p>
                    <p className="text-xs text-muted-foreground">Aula: {getLicaoTitulo(aulas.find(a => a.id === t.aulaId)?.licaoId ?? "")} — {t.motivo}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => { setItems(items.map(x => x.id === t.id ? { ...x, status: "Rejeitada" } : x)); toast.error("Solicitação recusada"); }}><X className="mr-1 h-4 w-4" />Recusar</Button>
                    <Button size="sm" onClick={() => { setItems(items.map(x => x.id === t.id ? { ...x, status: "Aprovada" } : x)); toast.success("Solicitação aceita"); }}><Check className="mr-1 h-4 w-4" />Aceitar</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admin">
          <Card>
            <CardHeader><CardTitle>Aprovação administrativa</CardTitle><CardDescription>{pendentes.length} solicitação(ões) pendente(s).</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {pendentes.map(t => {
                const aula = aulas.find(a => a.id === t.aulaId);
                return (
                  <div key={t.id} className="rounded-md border p-4">
                    <div className="grid gap-3 md:grid-cols-4">
                      <div><p className="text-xs text-muted-foreground">Professor atual</p><p className="font-medium">{getProfessorNome(t.professorAtualId)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Novo professor</p><p className="font-medium">{getProfessorNome(t.novoProfessorId)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Aula</p><p className="font-medium">Aula {aula?.numero} — {new Date(aula?.data ?? "").toLocaleDateString("pt-BR")}</p></div>
                      <div><p className="text-xs text-muted-foreground">Status</p><Badge variant="secondary">{t.status}</Badge></div>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">Motivo: {t.motivo}</p>
                    <div className="mt-4 flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => { setItems(items.map(x => x.id === t.id ? { ...x, status: "Rejeitada" } : x)); toast.error("Rejeitada"); }}>Rejeitar</Button>
                      <Button size="sm" onClick={() => { setItems(items.map(x => x.id === t.id ? { ...x, status: "Aprovada" } : x)); toast.success("Aprovada"); }}>Aprovar</Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
