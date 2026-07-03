import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, KeyRound, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { usuarios as initial, type Usuario } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/usuarios")({ component: UsuariosPage });

function UsuariosPage() {
  const [items, setItems] = useState<Usuario[]>(initial);

  return (
    <div>
      <PageHeader
        title="Usuários"
        description="Acesso restrito aos administradores. Gerencie contas e permissões."
        actions={<NovoUsuario onSave={(u) => { setItems([u, ...items]); toast.success("Usuário criado"); }} />}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Último acesso</TableHead>
                <TableHead>Situação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(u => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.nome}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell><Badge variant="outline">{u.perfil}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{u.ultimoAcesso}</TableCell>
                  <TableCell><Badge variant={u.situacao === "Ativo" ? "default" : "outline"}>{u.situacao}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" title="Resetar senha" onClick={() => toast.success("Senha resetada e enviada por email")}><KeyRound className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Excluir usuário?</AlertDialogTitle><AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { setItems(items.filter(x => x.id !== u.id)); toast.success("Usuário excluído"); }}>Excluir</AlertDialogAction>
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

function NovoUsuario({ onSave }: { onSave: (u: Usuario) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nome: "", email: "", perfil: "Professor", senha: "", confirmar: "", admin: false });
  const passOk = form.senha.length >= 6 && form.senha === form.confirmar;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Novo usuário</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo usuário</DialogTitle><DialogDescription>Cadastre um novo acesso ao sistema.</DialogDescription></DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2"><Label>Nome</Label><Input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} /></div>
          <div className="grid gap-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
          <div className="grid gap-2">
            <Label>Perfil</Label>
            <Select value={form.perfil} onValueChange={(v) => setForm({ ...form, perfil: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Professor">Professor</SelectItem>
                <SelectItem value="Pastor">Pastor</SelectItem>
                <SelectItem value="Superintendente">Superintendente</SelectItem>
                <SelectItem value="Administrador">Administrador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label>Senha inicial</Label><Input type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} /></div>
            <div className="grid gap-2"><Label>Confirmar senha</Label><Input type="password" value={form.confirmar} onChange={e => setForm({ ...form, confirmar: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2">
            <Checkbox checked={form.admin} onCheckedChange={(v) => setForm({ ...form, admin: !!v })} />
            <span className="text-sm">Definir como administrador</span>
          </label>
          <Alert>
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Primeiro acesso</AlertTitle>
            <AlertDescription>O usuário deverá alterar sua senha no primeiro acesso ao sistema.</AlertDescription>
          </Alert>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button disabled={!passOk || !form.nome || !form.email} onClick={() => {
            onSave({ id: `u${Date.now()}`, nome: form.nome, email: form.email, perfil: (form.admin ? "Administrador" : form.perfil) as Usuario["perfil"], ultimoAcesso: "-", situacao: "Ativo" });
            setOpen(false);
            setForm({ nome: "", email: "", perfil: "Professor", senha: "", confirmar: "", admin: false });
          }}>Criar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
