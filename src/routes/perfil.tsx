import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Pencil } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { classes, getClasseNome } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/perfil")({ component: PerfilPage });

function PerfilPage() {
  const user = {
    nome: "Admin Master", email: "admin@ebd.com", perfil: "Administrador",
    classes: [classes[0].id, classes[1].id],
  };
  return (
    <div>
      <PageHeader title="Meu perfil" description="Visualize e edite as suas informações." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="grid h-24 w-24 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">AM</div>
            <div>
              <p className="text-lg font-semibold">{user.nome}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Badge>{user.perfil}</Badge>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Informações</CardTitle><CardDescription>Dados da sua conta.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div><p className="text-xs text-muted-foreground">Nome</p><p className="font-medium">{user.nome}</p></div>
              <div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{user.email}</p></div>
              <div><p className="text-xs text-muted-foreground">Perfil</p><p className="font-medium">{user.perfil}</p></div>
              <div><p className="text-xs text-muted-foreground">Classes</p>
                <div className="mt-1 flex flex-wrap gap-1">{user.classes.map(c => <Badge key={c} variant="secondary">{getClasseNome(c)}</Badge>)}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" onClick={() => toast.info("Editar perfil")}><Pencil className="mr-2 h-4 w-4" />Editar perfil</Button>
              <Button onClick={() => toast.success("Solicitação de alteração enviada")}><KeyRound className="mr-2 h-4 w-4" />Alterar senha</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
