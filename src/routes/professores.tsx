import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, Eye, Search, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { professores as initial, classes, type Professor, type Perfil, getClasseNome } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/professores")({ component: ProfessoresPage });

function ProfessoresPage() {
  const [items, setItems] = useState<Professor[]>(initial);
  const [search, setSearch] = useState("");
  const [filterClasse, setFilterClasse] = useState("todas");
  const [filterAtivo, setFilterAtivo] = useState("todos");
  const [filterPerfil, setFilterPerfil] = useState("todos");

  const filtered = useMemo(() => items.filter(p =>
    (search === "" || p.nome.toLowerCase().includes(search.toLowerCase())) &&
    (filterClasse === "todas" || p.classes.includes(filterClasse)) &&
    (filterAtivo === "todos" || p.situacao === filterAtivo) &&
    (filterPerfil === "todos" || p.perfil === filterPerfil)
  ), [items, search, filterClasse, filterAtivo, filterPerfil]);

  return (
    <div>
      <PageHeader
        title="Professores"
        description="Gerencie os professores, perfis e classes vinculadas."
        actions={<ProfessorDialog onSave={(p) => { setItems([p, ...items]); toast.success("Professor cadastrado"); }} />}
      />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar por nome" className="pl-8" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterClasse} onValueChange={setFilterClasse}>
            <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as classes</SelectItem>
              {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterPerfil} onValueChange={setFilterPerfil}>
            <SelectTrigger><SelectValue placeholder="Perfil" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os perfis</SelectItem>
              <SelectItem value="Professor">Professor</SelectItem>
              <SelectItem value="Pastor">Pastor</SelectItem>
              <SelectItem value="Superintendente">Superintendente</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterAtivo} onValueChange={setFilterAtivo}>
            <SelectTrigger><SelectValue placeholder="Situação" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas</SelectItem>
              <SelectItem value="Ativo">Ativo</SelectItem>
              <SelectItem value="Inativo">Inativo</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Classes</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Situação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">Nenhum professor encontrado.</TableCell></TableRow>
              ) : filtered.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.codigo}</TableCell>
                  <TableCell className="font-medium">{p.nome}</TableCell>
                  <TableCell className="text-muted-foreground">{p.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {p.classes.map(cid => <Badge key={cid} variant="secondary" className="text-xs">{getClasseNome(cid)}</Badge>)}
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline">{p.perfil}</Badge></TableCell>
                  <TableCell><Badge variant={p.situacao === "Ativo" ? "default" : "outline"}>{p.situacao}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => toast.info(p.nome)}><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Excluir professor?</AlertDialogTitle><AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { setItems(items.filter(x => x.id !== p.id)); toast.success("Professor excluído"); }}>Excluir</AlertDialogAction>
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

function ProfessorDialog({ onSave }: { onSave: (p: Professor) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    codigo: "", nome: "", email: "", telefone: "",
    classes: [] as string[], perfil: "Professor" as Perfil, situacao: "Ativo" as "Ativo" | "Inativo",
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Novo professor</Button></DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Novo professor</DialogTitle><DialogDescription>Preencha os dados do professor.</DialogDescription></DialogHeader>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2"><Label>Código</Label><Input value={form.codigo} onChange={e => setForm({ ...form, codigo: e.target.value })} placeholder="PROF009" /></div>
          <div className="grid gap-2"><Label>Nome</Label><Input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} /></div>
          <div className="grid gap-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
          <div className="grid gap-2"><Label>Telefone</Label><Input value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} placeholder="(00) 00000-0000" /></div>
          <div className="grid gap-2 md:col-span-2">
            <Label>Classes</Label>
            <MultiSelectClasses selected={form.classes} onChange={(v) => setForm({ ...form, classes: v })} />
          </div>
          <div className="grid gap-2">
            <Label>Perfil</Label>
            <Select value={form.perfil} onValueChange={(v: Perfil) => setForm({ ...form, perfil: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Professor">Professor</SelectItem>
                <SelectItem value="Pastor">Pastor</SelectItem>
                <SelectItem value="Superintendente">Superintendente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Situação</Label>
            <Select value={form.situacao} onValueChange={(v: "Ativo" | "Inativo") => setForm({ ...form, situacao: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Ativo">Ativo</SelectItem>
                <SelectItem value="Inativo">Inativo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={() => {
            onSave({ id: `p${Date.now()}`, ...form });
            setOpen(false);
            setForm({ codigo: "", nome: "", email: "", telefone: "", classes: [], perfil: "Professor", situacao: "Ativo" });
          }}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function MultiSelectClasses({ selected, onChange }: { selected: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal">
          <span className="flex flex-wrap gap-1">
            {selected.length === 0 ? <span className="text-muted-foreground">Selecione as classes</span>
              : selected.map(id => (
                <Badge key={id} variant="secondary" className="text-xs">
                  {getClasseNome(id)}
                  <X className="ml-1 h-3 w-3" onClick={(e) => { e.stopPropagation(); toggle(id); }} />
                </Badge>
              ))}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2">
        {classes.map(c => (
          <label key={c.id} className="flex items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-muted cursor-pointer">
            <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} />
            <span className="text-sm">{c.nome}</span>
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
