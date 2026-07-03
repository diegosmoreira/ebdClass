import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, CalendarDays, GraduationCap, Users, BookOpen,
  ClipboardList, Repeat, FileBarChart2, UserCircle, Wand2, ListChecks, UserCog,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";

const groups = [
  {
    label: "Geral",
    items: [{ title: "Dashboard", url: "/", icon: LayoutDashboard }],
  },
  {
    label: "Cadastros",
    items: [
      { title: "Trimestres", url: "/trimestres", icon: CalendarDays },
      { title: "Classes", url: "/classes", icon: GraduationCap },
      { title: "Professores", url: "/professores", icon: Users },
      { title: "Lições", url: "/licoes", icon: BookOpen },
    ],
  },
  {
    label: "Aulas & Escalas",
    items: [
      { title: "Aulas", url: "/aulas", icon: ClipboardList },
      { title: "Gerar Escala", url: "/escalas/gerar", icon: Wand2 },
      { title: "Escalas", url: "/escalas", icon: ListChecks },
      { title: "Trocas", url: "/trocas", icon: Repeat },
    ],
  },
  {
    label: "Administração",
    items: [
      { title: "Usuários", url: "/usuarios", icon: UserCog },
      { title: "Relatórios", url: "/relatorios", icon: FileBarChart2 },
      { title: "Meu Perfil", url: "/perfil", icon: UserCircle },
    ],
  },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">EBD Manager</p>
            <p className="truncate text-xs text-muted-foreground">Escola Bíblica Dominical</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => {
                  const active = item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:hidden">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">
            AM
          </div>
          <div className="min-w-0 text-xs">
            <p className="truncate font-medium">Admin Master</p>
            <p className="truncate text-muted-foreground">admin@ebd.com</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
