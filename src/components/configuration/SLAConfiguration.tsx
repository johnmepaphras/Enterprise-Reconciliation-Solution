import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { SLAConfig } from "@/services/configuration-service";
import { cn } from "@/lib/utils";
import { Clock, AlertTriangle, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface SLAConfigurationProps {
  configs: SLAConfig[];
  isLoading?: boolean;
  onUpdate: (id: string, updates: Partial<SLAConfig>) => Promise<void>;
}

const severityConfig = {
  critical: { 
    label: 'Critical', 
    className: 'bg-destructive/10 text-destructive border-destructive/30',
    icon: AlertTriangle,
  },
  high: { 
    label: 'High', 
    className: 'bg-warning/10 text-warning border-warning/30',
    icon: AlertTriangle,
  },
  medium: { 
    label: 'Medium', 
    className: 'bg-accent/10 text-accent-foreground border-accent/30',
    icon: Clock,
  },
  low: { 
    label: 'Low', 
    className: 'bg-muted text-muted-foreground border-muted',
    icon: Clock,
  },
};

export function SLAConfiguration({ 
  configs, 
  isLoading = false, 
  onUpdate 
}: SLAConfigurationProps) {
  const [editedValues, setEditedValues] = useState<Record<string, { resolution: number; escalation: number }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValueChange = (id: string, field: 'resolution' | 'escalation', value: number) => {
    setEditedValues(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
    setErrors(prev => ({ ...prev, [id]: '' }));
  };

  const getDisplayValue = (config: SLAConfig, field: 'resolution' | 'escalation') => {
    if (editedValues[config.id]?.[field] !== undefined) {
      return editedValues[config.id][field];
    }
    return field === 'resolution' ? config.resolutionHours : config.escalationHours;
  };

  const hasChanges = (config: SLAConfig) => {
    const edited = editedValues[config.id];
    if (!edited) return false;
    return (
      (edited.resolution !== undefined && edited.resolution !== config.resolutionHours) ||
      (edited.escalation !== undefined && edited.escalation !== config.escalationHours)
    );
  };

  const validateConfig = (config: SLAConfig): string | null => {
    const resolution = getDisplayValue(config, 'resolution');
    const escalation = getDisplayValue(config, 'escalation');

    if (resolution <= 0) return 'Resolution time must be greater than 0';
    if (escalation <= 0) return 'Escalation time must be greater than 0';
    if (escalation >= resolution) return 'Escalation must occur before resolution deadline';
    if (resolution > 168) return 'Resolution time cannot exceed 168 hours (1 week)';
    
    return null;
  };

  const handleSave = async (config: SLAConfig) => {
    const error = validateConfig(config);
    if (error) {
      setErrors(prev => ({ ...prev, [config.id]: error }));
      return;
    }

    setSavingId(config.id);
    try {
      await onUpdate(config.id, {
        resolutionHours: getDisplayValue(config, 'resolution'),
        escalationHours: getDisplayValue(config, 'escalation'),
      });
      setEditedValues(prev => {
        const next = { ...prev };
        delete next[config.id];
        return next;
      });
      toast.success('SLA configuration saved');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggle = async (config: SLAConfig, isEnabled: boolean) => {
    await onUpdate(config.id, { isEnabled });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {configs.map((config) => {
        const severity = severityConfig[config.exceptionSeverity];
        const Icon = severity.icon;
        const error = errors[config.id];
        const changed = hasChanges(config);

        return (
          <Card 
            key={config.id}
            className={cn(
              "transition-all",
              !config.isEnabled && "opacity-60"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-6">
                {/* Severity indicator */}
                <div className={cn(
                  "rounded-lg p-3",
                  severity.className.replace('text-', 'bg-').replace('/10', '/20')
                )}>
                  <Icon className={cn("h-5 w-5", severity.className.split(' ')[1])} />
                </div>

                {/* Severity label */}
                <div className="min-w-[100px]">
                  <Badge variant="outline" className={severity.className}>
                    {severity.label}
                  </Badge>
                </div>

                {/* Resolution time */}
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">
                    Resolution
                  </Label>
                  <Input
                    type="number"
                    value={getDisplayValue(config, 'resolution')}
                    onChange={(e) => handleValueChange(config.id, 'resolution', parseInt(e.target.value) || 0)}
                    className="w-20 h-8"
                    min={1}
                    disabled={!config.isEnabled}
                  />
                  <span className="text-xs text-muted-foreground">hrs</span>
                </div>

                {/* Escalation time */}
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">
                    Escalation
                  </Label>
                  <Input
                    type="number"
                    value={getDisplayValue(config, 'escalation')}
                    onChange={(e) => handleValueChange(config.id, 'escalation', parseInt(e.target.value) || 0)}
                    className="w-20 h-8"
                    min={1}
                    disabled={!config.isEnabled}
                  />
                  <span className="text-xs text-muted-foreground">hrs</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 ml-auto">
                  {changed && (
                    <Button
                      size="sm"
                      onClick={() => handleSave(config)}
                      disabled={savingId === config.id || !config.isEnabled}
                    >
                      {savingId === config.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </>
                      )}
                    </Button>
                  )}
                  <Switch
                    checked={config.isEnabled}
                    onCheckedChange={(checked) => handleToggle(config, checked)}
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-destructive mt-2 ml-16">{error}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
