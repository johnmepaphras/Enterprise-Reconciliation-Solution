import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  AlertTriangle,
  Database,
  FileCode,
  Save,
  RotateCcw,
  Play,
  Plus,
  Trash2,
  Copy,
  GripVertical,
  X,
  HelpCircle,
  Code,
  History,
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  Clock,
} from "lucide-react";

interface RuleCondition {
  id: string;
  fieldA: string;
  operator: string;
  fieldB: string;
  isGlobalDefault?: boolean;
}

interface MatchingRuleGroup {
  id: string;
  name: string;
  conditions: RuleCondition[];
  thenAction: string;
  isExpanded: boolean;
  simulationReady?: boolean;
}

const configSections = [
  { id: "general", label: "General Settings", icon: Settings },
  { id: "matching", label: "Matching Rules", icon: GitBranch },
  { id: "tolerances", label: "Tolerance Thresholds", icon: Gauge },
  { id: "workflows", label: "Exception Workflows", icon: AlertTriangle },
];

const dataPipelineSections = [
  { id: "ingestion", label: "Data Ingestion", icon: Database },
  { id: "schema", label: "Schema Definitions", icon: FileCode },
];

const fieldOptionsA = [
  "Transaction ID",
  "Amount",
  "Date",
  "Reference",
  "Account Number",
  "Currency",
  "Description",
];

const fieldOptionsB = [
  "Counterparty.TransactionID",
  "Counterparty.Amount",
  "Counterparty.Date",
  "Counterparty.Reference",
  "Counterparty.Account",
  "Counterparty.Currency",
];

const operatorOptions = [
  { value: "equals", label: "Equals" },
  { value: "contains", label: "Contains" },
  { value: "startsWith", label: "Starts With" },
  { value: "within_tolerance", label: "Within Tolerance" },
  { value: "fuzzy_match", label: "Fuzzy Match" },
];

export default function Configuration() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState("matching");
  const [simulationMode, setSimulationMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Global tolerance defaults
  const [globalTolerance, setGlobalTolerance] = useState({
    absoluteAmount: 0.05,
    percentage: 1.00,
    autoApprove: true,
  });

  // Matching rules
  const [ruleGroups, setRuleGroups] = useState<MatchingRuleGroup[]>([
    {
      id: "rule-1",
      name: "Rule #1: Exact ID Match",
      isExpanded: true,
      conditions: [
        { id: "cond-1", fieldA: "Transaction ID", operator: "equals", fieldB: "Counterparty.TransactionID" },
        { id: "cond-2", fieldA: "Amount", operator: "within_tolerance", fieldB: "Default Settings", isGlobalDefault: true },
      ],
      thenAction: "Set status to Matched and assign Auto-Reconciled tag.",
    },
    {
      id: "rule-2",
      name: "Rule #2: Fuzzy Date Match",
      isExpanded: false,
      simulationReady: true,
      conditions: [
        { id: "cond-3", fieldA: "Date", operator: "fuzzy_match", fieldB: "Counterparty.Date" },
      ],
      thenAction: "Set status to Matched with manual review flag.",
    },
  ]);

  // Simulation stats
  const simulationStats = {
    matchRate: 98.2,
    matchRateChange: 1.2,
    exceptions: 142,
    exceptionsChange: -12,
    processingTime: 45,
    previewRecords: 10000,
  };

  const { data: matchingRules, isLoading: rulesLoading } = useQuery({
    queryKey: ['matching-rules'],
    queryFn: () => configurationService.getMatchingRules(),
  });

  const handleSave = () => {
    toast.success("Changes saved successfully");
    setHasChanges(false);
  };

  const handleDiscard = () => {
    toast.info("Changes discarded");
    setHasChanges(false);
  };

  const handleRunDryRun = () => {
    toast.info("Running simulation against 10k records...");
  };

  const addCondition = (ruleId: string) => {
    setRuleGroups(prev => prev.map(rule => {
      if (rule.id === ruleId) {
        return {
          ...rule,
          conditions: [
            ...rule.conditions,
            { id: `cond-${Date.now()}`, fieldA: "", operator: "equals", fieldB: "" },
          ],
        };
      }
      return rule;
    }));
    setHasChanges(true);
  };

  const removeCondition = (ruleId: string, conditionId: string) => {
    setRuleGroups(prev => prev.map(rule => {
      if (rule.id === ruleId) {
        return {
          ...rule,
          conditions: rule.conditions.filter(c => c.id !== conditionId),
        };
      }
      return rule;
    }));
    setHasChanges(true);
  };

  const addRuleGroup = () => {
    const newRule: MatchingRuleGroup = {
      id: `rule-${Date.now()}`,
      name: `Rule #${ruleGroups.length + 1}: New Rule`,
      isExpanded: true,
      conditions: [
        { id: `cond-${Date.now()}`, fieldA: "", operator: "equals", fieldB: "" },
      ],
      thenAction: "Set status to Matched.",
    };
    setRuleGroups(prev => [...prev, newRule]);
    setHasChanges(true);
  };

  const toggleRuleExpand = (ruleId: string) => {
    setRuleGroups(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, isExpanded: !rule.isExpanded } : rule
    ));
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

  return (
    <AppLayout>
      <div className="flex h-full">
        {/* Left Sidebar */}
        <div className="w-64 border-r bg-card flex flex-col">
          {/* System Status */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm font-medium text-success">SYSTEM ACTIVE</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">v2.4.0-stable</p>
          </div>

          {/* Core Settings */}
          <div className="flex-1 overflow-auto p-4 space-y-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Core Settings
              </p>
              <div className="space-y-1">
                {configSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeSection === section.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <section.icon className="h-4 w-4" />
                    {section.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Data Pipeline
              </p>
              <div className="space-y-1">
                {dataPipelineSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeSection === section.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <section.icon className="h-4 w-4" />
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Help Link */}
          <div className="p-4 border-t">
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <HelpCircle className="h-4 w-4" />
              Need help?
              <span className="text-xs opacity-70">View Documentation</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <span>Admin</span>
                <span>›</span>
                <span>Configuration</span>
                <span>›</span>
                <span className="text-foreground">Matching Rules</span>
              </div>
              <h1 className="text-2xl font-semibold text-primary">Reconciliation Logic</h1>
              <p className="text-muted-foreground mt-1">
                Define the core logic for matching transaction pairs across ledgers. Rules are processed in sequential order.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
                <span className="text-sm">Simulation Mode</span>
                <Switch
                  checked={simulationMode}
                  onCheckedChange={setSimulationMode}
                />
              </div>
              <Button variant="outline" onClick={handleDiscard} disabled={!hasChanges}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Discard
              </Button>
              <Button onClick={handleSave} disabled={!hasChanges}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-6 space-y-6">
            {/* Tabs */}
            <Tabs defaultValue="visual" className="w-full">
              <TabsList>
                <TabsTrigger value="visual" className="gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Visual Builder
                </TabsTrigger>
                <TabsTrigger value="json" className="gap-2">
                  <Code className="h-4 w-4" />
                  JSON Schema
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-2">
                  <History className="h-4 w-4" />
                  Version History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="visual" className="mt-6 space-y-6">
                {/* Global Tolerance Defaults */}
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        Global Tolerance Defaults
                      </CardTitle>
                      <Badge className="bg-success text-success-foreground">ACTIVE</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                          Absolute Amount
                        </Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                          <Input
                            type="number"
                            step="0.01"
                            value={globalTolerance.absoluteAmount}
                            onChange={(e) => {
                              setGlobalTolerance(prev => ({ ...prev, absoluteAmount: parseFloat(e.target.value) }));
                              setHasChanges(true);
                            }}
                            className="pl-7 bg-secondary/50"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Max difference allowed in base currency.</p>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                          Percentage (%)
                        </Label>
                        <div className="relative">
                          <Input
                            type="number"
                            step="0.01"
                            value={globalTolerance.percentage}
                            onChange={(e) => {
                              setGlobalTolerance(prev => ({ ...prev, percentage: parseFloat(e.target.value) }));
                              setHasChanges(true);
                            }}
                            className="pr-7 bg-secondary/50"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Relative deviation allowed.</p>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                          Auto-Approval
                        </Label>
                        <div className="flex items-center justify-between h-10 px-3 rounded-md border bg-secondary/50">
                          <span className="text-sm">Approve within tolerance</span>
                          <Switch
                            checked={globalTolerance.autoApprove}
                            onCheckedChange={(checked) => {
                              setGlobalTolerance(prev => ({ ...prev, autoApprove: checked }));
                              setHasChanges(true);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Matching Criteria */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Matching Criteria</h2>
                    <Button variant="ghost" onClick={addRuleGroup} className="text-primary">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Rule Group
                    </Button>
                  </div>

                  {ruleGroups.map((rule, ruleIndex) => (
                    <Card key={rule.id} className="overflow-hidden">
                      <div
                        className="flex items-center gap-3 p-4 bg-muted/50 cursor-pointer"
                        onClick={() => toggleRuleExpand(rule.id)}
                      >
                        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                        <span className="font-medium flex-1">{rule.name}</span>
                        {rule.simulationReady && (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                            SIMULATION READY
                          </Badge>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {rule.isExpanded && (
                        <CardContent className="p-4 space-y-4">
                          {rule.conditions.map((condition, condIndex) => (
                            <div key={condition.id} className="flex items-center gap-3">
                              <Badge
                                variant="outline"
                                className={`w-12 justify-center ${condIndex === 0 ? "bg-primary/10 text-primary border-primary/30" : "bg-muted"}`}
                              >
                                {condIndex === 0 ? "IF" : "AND"}
                              </Badge>
                              <Select
                                value={condition.fieldA}
                                onValueChange={(value) => {
                                  setRuleGroups(prev => prev.map(r => {
                                    if (r.id === rule.id) {
                                      return {
                                        ...r,
                                        conditions: r.conditions.map(c =>
                                          c.id === condition.id ? { ...c, fieldA: value } : c
                                        ),
                                      };
                                    }
                                    return r;
                                  }));
                                  setHasChanges(true);
                                }}
                              >
                                <SelectTrigger className="w-40 bg-secondary/50">
                                  <SelectValue placeholder="Select field" />
                                </SelectTrigger>
                                <SelectContent>
                                  {fieldOptionsA.map(field => (
                                    <SelectItem key={field} value={field}>{field}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Select
                                value={condition.operator}
                                onValueChange={(value) => {
                                  setRuleGroups(prev => prev.map(r => {
                                    if (r.id === rule.id) {
                                      return {
                                        ...r,
                                        conditions: r.conditions.map(c =>
                                          c.id === condition.id ? { ...c, operator: value } : c
                                        ),
                                      };
                                    }
                                    return r;
                                  }));
                                  setHasChanges(true);
                                }}
                              >
                                <SelectTrigger className="w-36 bg-secondary/50">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {operatorOptions.map(op => (
                                    <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <div className="flex-1 relative">
                                {condition.isGlobalDefault ? (
                                  <div className="flex items-center justify-between h-10 px-3 rounded-md border bg-secondary/50">
                                    <span className="text-sm text-muted-foreground">{condition.fieldB}</span>
                                    <Badge variant="secondary" className="text-xs">Global Default</Badge>
                                  </div>
                                ) : (
                                  <Select
                                    value={condition.fieldB}
                                    onValueChange={(value) => {
                                      setRuleGroups(prev => prev.map(r => {
                                        if (r.id === rule.id) {
                                          return {
                                            ...r,
                                            conditions: r.conditions.map(c =>
                                              c.id === condition.id ? { ...c, fieldB: value } : c
                                            ),
                                          };
                                        }
                                        return r;
                                      }));
                                      setHasChanges(true);
                                    }}
                                  >
                                    <SelectTrigger className="bg-secondary/50">
                                      <SelectValue placeholder="Select target field" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {fieldOptionsB.map(field => (
                                        <SelectItem key={field} value={field}>{field}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={() => removeCondition(rule.id, condition.id)}
                                disabled={rule.conditions.length <= 1}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addCondition(rule.id)}
                            className="ml-14"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Condition
                          </Button>

                          <div className="flex items-center gap-3 pt-2 border-t">
                            <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
                              THEN
                            </Badge>
                            <p className="text-sm">
                              Set status to <span className="font-medium">Matched</span> and assign{" "}
                              <span className="font-medium">Auto-Reconciled</span> tag.
                            </p>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="json" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto max-h-96">
{JSON.stringify({
  version: "2.4.0",
  globalTolerance,
  rules: ruleGroups.map(r => ({
    name: r.name,
    conditions: r.conditions,
    action: r.thenAction,
  })),
}, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {[
                        { version: "2.4.0", date: "Today, 10:45 AM", user: "Sarah M.", change: "Updated tolerance threshold" },
                        { version: "2.3.9", date: "Yesterday, 3:20 PM", user: "John D.", change: "Added fuzzy date matching rule" },
                        { version: "2.3.8", date: "Jan 15, 2024", user: "Admin", change: "Initial configuration" },
                      ].map((entry, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-4">
                            <Badge variant="outline">v{entry.version}</Badge>
                            <div>
                              <p className="text-sm font-medium">{entry.change}</p>
                              <p className="text-xs text-muted-foreground">by {entry.user}</p>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">{entry.date}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Simulation Footer */}
          {simulationMode && (
            <div className="border-t bg-muted/50 p-4 flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Est. Match Rate</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">{simulationStats.matchRate}%</span>
                    <span className="text-xs text-success flex items-center">
                      <TrendingUp className="h-3 w-3 mr-0.5" />
                      {simulationStats.matchRateChange}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Exceptions</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">{simulationStats.exceptions}</span>
                    <span className="text-xs text-destructive flex items-center">
                      <TrendingDown className="h-3 w-3 mr-0.5" />
                      {Math.abs(simulationStats.exceptionsChange)}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Processing Time</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">~{simulationStats.processingTime}ms</span>
                    <span className="text-xs text-muted-foreground">/txn</span>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Previewing against last {(simulationStats.previewRecords / 1000).toFixed(0)}k records
                </div>
              </div>
              <Button onClick={handleRunDryRun}>
                <Play className="h-4 w-4 mr-2" />
                Run Dry Run
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
