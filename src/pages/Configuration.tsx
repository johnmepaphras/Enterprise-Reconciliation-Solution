import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MatchingRulesTable } from "@/components/configuration/MatchingRulesTable";
import { ToleranceSettings } from "@/components/configuration/ToleranceSettings";
import { SLAConfiguration } from "@/components/configuration/SLAConfiguration";
import { NotificationSettings } from "@/components/configuration/NotificationSettings";
import { RuleEditDialog } from "@/components/configuration/RuleEditDialog";
import { 
  configurationService, 
  MatchingRule,
} from "@/services/configuration-service";
import { toast } from "sonner";
import { 
  Settings, 
  ShieldX, 
  GitBranch, 
  Gauge, 
  Clock, 
  Bell,
  CheckCircle2,
} from "lucide-react";

export default function Configuration() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [editingRule, setEditingRule] = useState<MatchingRule | null>(null);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);

  const { data: matchingRules, isLoading: rulesLoading } = useQuery({
    queryKey: ['matching-rules'],
    queryFn: () => configurationService.getMatchingRules(),
  });

  const { data: tolerances, isLoading: tolerancesLoading } = useQuery({
    queryKey: ['tolerance-configs'],
    queryFn: () => configurationService.getToleranceConfigs(),
  });

  const { data: slaConfigs, isLoading: slaLoading } = useQuery({
    queryKey: ['sla-configs'],
    queryFn: () => configurationService.getSLAConfigs(),
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notification-configs'],
    queryFn: () => configurationService.getNotificationConfigs(),
  });

  const handleRuleToggle = async (id: string, isEnabled: boolean) => {
    const result = await configurationService.toggleMatchingRule(id, isEnabled);
    if (result.success) {
      toast.success(`Rule ${isEnabled ? 'enabled' : 'disabled'}`);
      queryClient.invalidateQueries({ queryKey: ['matching-rules'] });
    }
  };

  const handleRuleEdit = (rule: MatchingRule) => {
    setEditingRule(rule);
    setRuleDialogOpen(true);
  };

  const handleRuleSave = async (id: string, updates: Partial<MatchingRule>) => {
    const result = await configurationService.updateMatchingRule(id, updates);
    if (result.success) {
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['matching-rules'] });
    }
  };

  const handleToleranceUpdate = async (id: string, updates: any) => {
    const result = await configurationService.updateToleranceConfig(id, updates);
    if (result.success) {
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['tolerance-configs'] });
    }
  };

  const handleSLAUpdate = async (id: string, updates: any) => {
    const result = await configurationService.updateSLAConfig(id, updates);
    if (result.success) {
      queryClient.invalidateQueries({ queryKey: ['sla-configs'] });
    }
  };

  const handleNotificationUpdate = async (id: string, updates: any) => {
    const result = await configurationService.updateNotificationConfig(id, updates);
    if (result.success) {
      toast.success('Notification settings updated');
      queryClient.invalidateQueries({ queryKey: ['notification-configs'] });
    }
  };

  if (!permissions.canAccessConfiguration) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Configuration</h1>
            <p className="text-muted-foreground mt-1">
              Configure reconciliation rules, data sources, and system settings.
            </p>
          </div>

          <Alert variant="destructive" className="max-w-lg">
            <ShieldX className="h-4 w-4" />
            <AlertTitle>Access Restricted</AlertTitle>
            <AlertDescription>
              You don't have permission to access the Configuration module. 
              This feature is available to Admin users only.
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  const enabledRulesCount = matchingRules?.filter(r => r.isEnabled).length || 0;
  const enabledTolerancesCount = tolerances?.filter(t => t.isEnabled).length || 0;

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Configuration</h1>
          <p className="text-muted-foreground mt-1">
            Configure reconciliation rules, data sources, and system settings.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <GitBranch className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{enabledRulesCount}</p>
                  <p className="text-xs text-muted-foreground">Active Rules</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-success/10 p-2">
                  <Gauge className="h-4 w-4 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{enabledTolerancesCount}</p>
                  <p className="text-xs text-muted-foreground">Tolerances</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-warning/10 p-2">
                  <Clock className="h-4 w-4 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{slaConfigs?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">SLA Policies</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-accent/10 p-2">
                  <Bell className="h-4 w-4 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{notifications?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Notifications</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Configuration Tabs */}
        <Tabs defaultValue="rules" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="rules" className="gap-2">
              <GitBranch className="h-4 w-4" />
              <span className="hidden sm:inline">Matching Rules</span>
              <span className="sm:hidden">Rules</span>
            </TabsTrigger>
            <TabsTrigger value="tolerances" className="gap-2">
              <Gauge className="h-4 w-4" />
              <span className="hidden sm:inline">Tolerances</span>
              <span className="sm:hidden">Tolerance</span>
            </TabsTrigger>
            <TabsTrigger value="sla" className="gap-2">
              <Clock className="h-4 w-4" />
              <span>SLA</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
              <span className="sm:hidden">Alerts</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  Matching Rules Configuration
                  <Badge variant="outline">{matchingRules?.length || 0} rules</Badge>
                </CardTitle>
                <CardDescription>
                  Define how records are matched between source systems. Rules are processed in priority order.
                </CardDescription>
              </CardHeader>
            </Card>
            <MatchingRulesTable
              rules={matchingRules || []}
              isLoading={rulesLoading}
              onToggle={handleRuleToggle}
              onEdit={handleRuleEdit}
            />
          </TabsContent>

          <TabsContent value="tolerances" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tolerance Thresholds</CardTitle>
                <CardDescription>
                  Configure acceptable variance levels for different reconciliation types. 
                  Records within tolerance are auto-matched.
                </CardDescription>
              </CardHeader>
            </Card>
            <ToleranceSettings
              tolerances={tolerances || []}
              isLoading={tolerancesLoading}
              onUpdate={handleToleranceUpdate}
            />
          </TabsContent>

          <TabsContent value="sla" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">SLA Configuration</CardTitle>
                <CardDescription>
                  Define resolution and escalation timeframes for each exception severity level.
                  Escalation occurs when resolution deadline approaches.
                </CardDescription>
              </CardHeader>
            </Card>
            <SLAConfiguration
              configs={slaConfigs || []}
              isLoading={slaLoading}
              onUpdate={handleSLAUpdate}
            />
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notification Settings</CardTitle>
                <CardDescription>
                  Configure how and when users are notified about system events.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <NotificationSettings
                  configs={notifications || []}
                  isLoading={notificationsLoading}
                  onUpdate={handleNotificationUpdate}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Rule Edit Dialog */}
        <RuleEditDialog
          rule={editingRule}
          open={ruleDialogOpen}
          onOpenChange={setRuleDialogOpen}
          onSave={handleRuleSave}
        />
      </div>
    </AppLayout>
  );
}
