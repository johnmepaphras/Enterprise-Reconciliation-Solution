import { useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileSearch,
  AlertTriangle,
  CheckSquare,
  BarChart3,
  Settings,
  ClipboardList,
  FileCode2,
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
  permission: keyof ReturnType<typeof usePermissions>;
}

const mainNavItems: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, permission: "canAccessDashboard" },
  { title: "Reconciliations", url: "/reconciliations", icon: FileSearch, permission: "canAccessReconciliations" },
  { title: "Templates", url: "/templates", icon: FileCode2, permission: "canAccessTemplates" },
  { title: "Exceptions", url: "/exceptions", icon: AlertTriangle, permission: "canAccessExceptions" },
  { title: "Approvals", url: "/approvals", icon: CheckSquare, permission: "canAccessApprovals" },
  { title: "Reports", url: "/reports", icon: BarChart3, permission: "canAccessReports" },
];

const systemNavItems: NavItem[] = [
  { title: "Configuration", url: "/configuration", icon: Settings, permission: "canAccessConfiguration" },
  { title: "Audit Logs", url: "/audit-logs", icon: ClipboardList, permission: "canAccessAuditLogs" },
];

export function AppSidebar() {
  const location = useLocation();
  const { state } = useSidebar();
  const permissions = usePermissions();
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => location.pathname.startsWith(path);

  const renderNavItems = (items: NavItem[]) => {
    return items
      .filter((item) => permissions[item.permission])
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

  // Filter out system nav items if none are accessible
  const accessibleSystemItems = systemNavItems.filter(item => permissions[item.permission]);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className={`flex items-center ${isCollapsed ? 'justify-center py-4' : 'px-3 py-5'}`}>
          <Logo 
            size={isCollapsed ? "md" : "xl"} 
            variant="full" 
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

        {accessibleSystemItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>System</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{renderNavItems(systemNavItems)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="p-4 text-xs text-sidebar-foreground/60">
          {!isCollapsed && <span>© 2024 Ixigo IQ</span>}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
