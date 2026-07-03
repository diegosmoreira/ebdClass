import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Eye, Pencil, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { trimestres as initial, getSundaysBetween } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/trimestres")({ component: TrimestresPage });

function TrimestresPage() {
  const [items, setItems] = useState(initial);
  const [filterAno, setFilterAno] = useState<string>("todos");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [search, setSearch] = useState("");

  const anos = Array.from(new Set(items.map(t => t.ano))).sort();

  const filtered = useMemo(() => items.filter(t =>
    (filterAno === "todos" || String(t.ano) === filterAno) &&
    (filterStatus === "todos" || t.status === filterStatus) &&
    (search === "" || t.titulo.toLowerCase().includes(search.toLowerCase()) || String(t.numero).includes(search))
  ), [items, filterAno, filterStatus, search]);

  return (
    <div>
      <PageHeader
        title="Trimestres"
        description="Gerencie os trimestres letivos e as 13 aulas por trimestre."
        actions={<NovoTrimestreDialog onCreate={(t) => setItems([t, ...items])} />}
      />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar por título ou número" className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={filterAno} onValueChange={setFilterAno}>
            <SelectTrigger><SelectValue placeholder="Ano" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os anos</SelectItem>
              {anos.map(a => <SelectItem key={a} value={String(a)}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              <SelectItem value="Ativo">Ativo</SelectItem>
              <SelectItem value="Planejado">Planejado</SelectItem>
              <SelectItem value="Encerrado">Encerrado</SelectItem>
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
                <TableHead>Título</TableHead>
                <TableHead>Ano</TableHead>
                <TableHead>Início</TableHead>
                <TableHead>Fim</TableHead>
                <TableHead>Aulas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">Nenhum trimestre encontrado.</TableCell></TableRow>
              ) : filtered.map(t => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.numero}º</TableCell>
                  <TableCell>{t.titulo}</TableCell>
                  <TableCell>{t.ano}</TableCell>
                  <TableCell>{new Date(t.dataInicial).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell>{new Date(t.dataFinal).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell>{t.aulasCount}</TableCell>
                  <TableCell>
                    <Badge variant={t.status === "Ativo" ? "default" : t.status === "Planejado" ? "secondary" : "outline"}>{t.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <VisualizarDialog trimestre={t} />
                      <Button variant="ghost" size="icon" title="Editar" onClick={() => toast.info("Abrindo edição...")}><Pencil className="h-4 w-4" /></Button>
                      <ExcluirDialog onConfirm={() => { setItems(items.filter(x => x.id !== t.id)); toast.success("Trimestre excluído"); }} />
                    </div>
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

function ExcluirDialog({ onConfirm }: { onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Excluir"><Trash2 className="h-4 w-4 text-destructive" /></Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function VisualizarDialog({ trimestre }: { trimestre: (typeof initial)[number] }) {
  const sundays = getSundaysBetween(trimestre.dataInicial, trimestre.dataFinal);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Visualizar"><Eye className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{trimestre.numero}º Trimestre / {trimestre.ano} — {trimestre.titulo}</DialogTitle>
          <DialogDescription>{new Date(trimestre.dataInicial).toLocaleDateString("pt-BR")} a {new Date(trimestre.dataFinal).toLocaleDateString("pt-BR")}</DialogDescription>
        </DialogHeader>
        <div className="max-h-96 overflow-y-auto rounded-md border">
          <Table>
            <TableHeader><TableRow><TableHead>Aula</TableHead><TableHead>Data</TableHead><TableHead>Domingo</TableHead></TableRow></TableHeader>
            <TableBody>
              {sundays.map((d, i) => (
                <TableRow key={d}>
                  <TableCell>Aula {i + 1}</TableCell>
                  <TableCell>{new Date(d).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell className="text-muted-foreground">Domingo {i + 1}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NovoTrimestreDialog({ onCreate }: { onCreate: (t: (typeof initial)[number]) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ numero: "1", ano: String(new Date().getFullYear()), titulo: "", dataInicial: "", dataFinal: "" });
  const sundays = useMemo(() => getSundaysBetween(form.dataInicial, form.dataFinal), [form.dataInicial, form.dataFinal]);
  const isValid = sundays.length === 13 && form.titulo.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />Novo trimestre</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Novo trimestre</DialogTitle>
          <DialogDescription>Preencha os dados. As 13 aulas serão geradas automaticamente pelos domingos do período.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>Número</Label>
            <Select value={form.numero} onValueChange={(v) => setForm({ ...form, numero: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[1,2,3,4].map(n => <SelectItem key={n} value={String(n)}>{n}º trimestre</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Ano</Label>
            <Input type="number" value={form.ano} onChange={e => setForm({ ...form, ano: e.target.value })} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label>Título</Label>
            <Input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} placeholder="Ex.: A Vida em Cristo" />
          </div>
          <div className="grid gap-2">
            <Label>Data inicial</Label>
            <Input type="date" value={form.dataInicial} onChange={e => setForm({ ...form, dataInicial: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>Data final</Label>
            <Input type="date" value={form.dataFinal} onChange={e => setForm({ ...form, dataFinal: e.target.value })} />
          </div>
        </div>

        {form.dataInicial && form.dataFinal && (
          <div className="mt-2">
            <div className={`flex items-center gap-2 rounded-md border p-3 text-sm ${sundays.length === 13 ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
              {sundays.length === 13
                ? <><CheckCircle2 className="h-4 w-4" /> Perfeito! {sundays.length} domingos encontrados — 13 aulas serão geradas.</>
                : <><AlertCircle className="h-4 w-4" /> {sundays.length} domingo(s) encontrados. É necessário exatamente 13.</>}
            </div>

            {sundays.length === 13 && (
              <div className="mt-3 max-h-64 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader><TableRow><TableHead>Aula</TableHead><TableHead>Data</TableHead><TableHead>Domingo</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {sundays.map((d, i) => (
                      <TableRow key={d}>
                        <TableCell>Aula {i + 1}</TableCell>
                        <TableCell>{new Date(d).toLocaleDateString("pt-BR")}</TableCell>
                        <TableCell className="text-muted-foreground">Domingo {i + 1}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button disabled={!isValid} onClick={() => {
            onCreate({
              id: `t${Date.now()}`,
              numero: Number(form.numero),
              ano: Number(form.ano),
              titulo: form.titulo,
              dataInicial: form.dataInicial,
              dataFinal: form.dataFinal,
              aulasCount: 13,
              status: "Planejado",
            });
            toast.success("Trimestre criado com sucesso");
            setOpen(false);
            setForm({ numero: "1", ano: String(new Date().getFullYear()), titulo: "", dataInicial: "", dataFinal: "" });
          }}>Criar trimestre</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
