import { useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileSearch,
  AlertTriangle,
  CheckSquare,
  BarChart3,
  Settings,
  ClipboardList,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { usePermissions } from "@/hooks/use-auth";
import { Logo } from "@/components/brand/Logo";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const mainNavItems: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Reconciliations", url: "/reconciliations", icon: FileSearch },
  { title: "Exceptions", url: "/exceptions", icon: AlertTriangle },
  { title: "Approvals", url: "/approvals", icon: CheckSquare },
  { title: "Reports", url: "/reports", icon: BarChart3 },
];

const systemNavItems: NavItem[] = [
  { title: "Configuration", url: "/configuration", icon: Settings, adminOnly: true },
  { title: "Audit Logs", url: "/audit-logs", icon: ClipboardList },
];

export function AppSidebar() {
  const location = useLocation();
  const { state } = useSidebar();
  const permissions = usePermissions();
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => location.pathname === path;

  const renderNavItems = (items: NavItem[]) => {
    return items
      .filter((item) => !item.adminOnly || permissions.canConfigureRules)
      .map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={isActive(item.url)}
            tooltip={item.title}
          >
            <NavLink
              to={item.url}
              className="flex items-center gap-3"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.title}</span>
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ));
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex h-14 items-center px-4">
          <Logo 
            size="sm" 
            variant={isCollapsed ? "icon" : "full"} 
            theme="dark" 
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderNavItems(mainNavItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderNavItems(systemNavItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="p-4 text-xs text-sidebar-foreground/60">
          {!isCollapsed && <span>© 2024 Ixigo IQ</span>}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
