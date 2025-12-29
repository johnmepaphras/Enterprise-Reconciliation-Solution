import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { ToleranceConfig } from "@/services/configuration-service";
import { cn } from "@/lib/utils";
import { Edit2, Save, X, Loader2 } from "lucide-react";

interface ToleranceSettingsProps {
  tolerances: ToleranceConfig[];
  isLoading?: boolean;
  onUpdate: (id: string, updates: Partial<ToleranceConfig>) => Promise<void>;
}

const reconciliationTypeLabels: Record<string, string> = {
  booking_invoice: 'Booking vs Invoice',
  supplier_statement: 'Supplier Statement',
  cancellation_credit: 'Cancellation vs Credit',
  agent_master: 'Agent Master',
  payment_gateway: 'Payment Gateway',
  commission_earned: 'Commission Earned',
};

const toleranceTypeColors = {
  amount: 'bg-success/10 border-success/30',
  percentage: 'bg-primary/10 border-primary/30',
  days: 'bg-warning/10 border-warning/30',
};

export function ToleranceSettings({ 
  tolerances, 
  isLoading = false, 
  onUpdate 
}: ToleranceSettingsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleEdit = (tolerance: ToleranceConfig) => {
    setEditingId(tolerance.id);
    setEditValue(tolerance.value);
    setErrors({});
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValue(0);
    setErrors({});
  };

  const validateValue = (value: number, type: string): string | null => {
    if (isNaN(value)) return 'Please enter a valid number';
    if (value < 0) return 'Value must be positive';
    if (type === 'percentage' && value > 100) return 'Percentage cannot exceed 100';
    if (type === 'days' && value > 365) return 'Days cannot exceed 365';
    if (type === 'amount' && value > 100000) return 'Amount seems too high';
    return null;
  };

  const handleSave = async (tolerance: ToleranceConfig) => {
    const error = validateValue(editValue, tolerance.toleranceType);
    if (error) {
      setErrors({ [tolerance.id]: error });
      return;
    }

    setIsSaving(true);
    try {
      await onUpdate(tolerance.id, { value: editValue });
      setEditingId(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (tolerance: ToleranceConfig, isEnabled: boolean) => {
    await onUpdate(tolerance.id, { isEnabled });
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-10 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tolerances.map((tolerance) => {
        const isEditing = editingId === tolerance.id;
        const hasError = errors[tolerance.id];

        return (
          <Card 
            key={tolerance.id}
            className={cn(
              "transition-all",
              toleranceTypeColors[tolerance.toleranceType],
              !tolerance.isEnabled && "opacity-60"
            )}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-base">{tolerance.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {reconciliationTypeLabels[tolerance.reconciliationType]}
                  </CardDescription>
                </div>
                <Switch
                  checked={tolerance.isEnabled}
                  onCheckedChange={(checked) => handleToggle(tolerance, checked)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                {tolerance.description}
              </p>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Tolerance Value ({tolerance.toleranceType})
                </Label>
                
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={editValue}
                        onChange={(e) => {
                          setEditValue(parseFloat(e.target.value));
                          setErrors({});
                        }}
                        className={cn(
                          "w-24",
                          hasError && "border-destructive focus-visible:ring-destructive"
                        )}
                        step={tolerance.toleranceType === 'percentage' ? 0.1 : 1}
                        min={0}
                      />
                      <span className="text-sm text-muted-foreground">
                        {tolerance.unit}
                      </span>
                      <div className="flex gap-1 ml-auto">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancel}
                          disabled={isSaving}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSave(tolerance)}
                          disabled={isSaving}
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    {hasError && (
                      <p className="text-xs text-destructive">{hasError}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold">{tolerance.value}</span>
                      <span className="text-sm text-muted-foreground">
                        {tolerance.unit}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(tolerance)}
                      disabled={!tolerance.isEnabled}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
