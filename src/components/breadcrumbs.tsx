import { Link, useRouterState } from "@tanstack/react-router";
import { Fragment } from "react";
import { ChevronRight, Home } from "lucide-react";

const labels: Record<string, string> = {
  "": "Dashboard",
  trimestres: "Trimestres",
  classes: "Classes",
  professores: "Professores",
  licoes: "Lições",
  aulas: "Aulas",
  escalas: "Escalas",
  gerar: "Gerar",
  trocas: "Trocas",
  usuarios: "Usuários",
  relatorios: "Relatórios",
  perfil: "Perfil",
  novo: "Novo",
  editar: "Editar",
  visualizar: "Visualizar",
};

export function Breadcrumbs() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const parts = pathname.split("/").filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link to="/" className="flex items-center gap-1 hover:text-foreground">
        <Home className="h-3.5 w-3.5" />
        <span className="sr-only">Início</span>
      </Link>
      {parts.map((p, i) => {
        const href = "/" + parts.slice(0, i + 1).join("/");
        const isLast = i === parts.length - 1;
        const label = labels[p] ?? p;
        return (
          <Fragment key={href}>
            <ChevronRight className="h-3.5 w-3.5" />
            {isLast ? (
              <span className="font-medium text-foreground">{label}</span>
            ) : (
              <Link to={href} className="hover:text-foreground">{label}</Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
