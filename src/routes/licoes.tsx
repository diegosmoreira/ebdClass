import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, Eye, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { licoes as initial, classes, trimestres, type Licao, getClasseNome, getTrimestreTitulo } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/licoes")({ component: LicoesPage });

function LicoesPage() {
  const [items, setItems] = useState<Licao[]>(initial);
  const [filterClasse, setFilterClasse] = useState("todas");
  const [filterTri, setFilterTri] = useState("todos");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => items.filter(l =>
    (filterClasse === "todas" || l.classeId === filterClasse) &&
    (filterTri === "todos" || l.trimestreId === filterTri) &&
    (search === "" || l.titulo.toLowerCase().includes(search.toLowerCase()) || String(l.numero).includes(search))
  ), [items, filterClasse, filterTri, search]);

  return (
    <div>
      <PageHeader
        title="Lições"
        description="Cadastro das lições por classe e trimestre."
        actions={<NovaLicao onSave={(l) => { setItems([...items, l]); toast.success("Lição criada"); }} />}
      />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar lição" className="pl-8" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterClasse} onValueChange={setFilterClasse}>
            <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as classes</SelectItem>
              {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTri} onValueChange={setFilterTri}>
            <SelectTrigger><SelectValue placeholder="Trimestre" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os trimestres</SelectItem>
              {trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano} — {t.titulo}</SelectItem>)}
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
                <TableHead>Classe</TableHead>
                <TableHead>Trimestre</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">Nenhuma lição encontrada.</TableCell></TableRow>
              ) : filtered.map(l => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{l.numero}</TableCell>
                  <TableCell>{l.titulo}</TableCell>
                  <TableCell>{getClasseNome(l.classeId)}</TableCell>
                  <TableCell>{getTrimestreTitulo(l.trimestreId)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Excluir lição?</AlertDialogTitle><AlertDialogDescription>Ação irreversível.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { setItems(items.filter(x => x.id !== l.id)); toast.success("Lição excluída"); }}>Excluir</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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

function NovaLicao({ onSave }: { onSave: (l: Licao) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ classeId: classes[0].id, trimestreId: trimestres[0].id, numero: "1", titulo: "" });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Nova lição</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nova lição</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Classe</Label>
            <Select value={form.classeId} onValueChange={(v) => setForm({ ...form, classeId: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Trimestre</Label>
            <Select value={form.trimestreId} onValueChange={(v) => setForm({ ...form, trimestreId: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{trimestres.map(t => <SelectItem key={t.id} value={t.id}>{t.numero}º/{t.ano}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2"><Label>Número</Label><Input type="number" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} /></div>
          <div className="grid gap-2"><Label>Título</Label><Input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={() => {
            onSave({ id: `l${Date.now()}`, ...form, numero: Number(form.numero) });
            setOpen(false);
            setForm({ classeId: classes[0].id, trimestreId: trimestres[0].id, numero: "1", titulo: "" });
          }}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
