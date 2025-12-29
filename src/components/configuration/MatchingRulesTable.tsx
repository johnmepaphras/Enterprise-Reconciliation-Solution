import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MatchingRule } from "@/services/configuration-service";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Edit2, GripVertical } from "lucide-react";

interface MatchingRulesTableProps {
  rules: MatchingRule[];
  isLoading?: boolean;
  onToggle: (id: string, isEnabled: boolean) => void;
  onEdit: (rule: MatchingRule) => void;
}

const reconciliationTypeLabels: Record<string, string> = {
  booking_invoice: 'Booking vs Invoice',
  supplier_statement: 'Supplier Statement',
  cancellation_credit: 'Cancellation vs Credit',
  agent_master: 'Agent Master',
  payment_gateway: 'Payment Gateway',
  commission_earned: 'Commission Earned',
};

const matchTypeConfig = {
  exact: { label: 'Exact', className: 'bg-success/10 text-success border-success/30' },
  fuzzy: { label: 'Fuzzy', className: 'bg-warning/10 text-warning border-warning/30' },
  numeric: { label: 'Numeric', className: 'bg-primary/10 text-primary border-primary/30' },
  date: { label: 'Date', className: 'bg-accent/10 text-accent-foreground border-accent/30' },
};

export function MatchingRulesTable({ 
  rules, 
  isLoading = false, 
  onToggle, 
  onEdit 
}: MatchingRulesTableProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggle = async (id: string, isEnabled: boolean) => {
    setTogglingId(id);
    await onToggle(id, isEnabled);
    setTogglingId(null);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Matching Rules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Group rules by reconciliation type
  const groupedRules = rules.reduce((acc, rule) => {
    if (!acc[rule.reconciliationType]) {
      acc[rule.reconciliationType] = [];
    }
    acc[rule.reconciliationType].push(rule);
    return acc;
  }, {} as Record<string, MatchingRule[]>);

  return (
    <div className="space-y-6">
      {Object.entries(groupedRules).map(([type, typeRules]) => (
        <Card key={type}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              {reconciliationTypeLabels[type] || type}
              <Badge variant="outline" className="text-xs">
                {typeRules.length} rules
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Rule Name</TableHead>
                  <TableHead>Field Mapping</TableHead>
                  <TableHead>Match Type</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {typeRules
                  .sort((a, b) => a.priority - b.priority)
                  .map((rule) => {
                    const matchType = matchTypeConfig[rule.matchType];
                    return (
                      <TableRow key={rule.id}>
                        <TableCell>
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{rule.name}</p>
                            <p className="text-xs text-muted-foreground">{rule.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs font-mono">
                            <span className="text-muted-foreground">{rule.fieldA}</span>
                            <span className="mx-2">↔</span>
                            <span className="text-muted-foreground">{rule.fieldB}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={matchType.className}>
                            {matchType.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{rule.priority}</Badge>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={rule.isEnabled}
                            onCheckedChange={(checked) => handleToggle(rule.id, checked)}
                            disabled={togglingId === rule.id}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(rule)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
