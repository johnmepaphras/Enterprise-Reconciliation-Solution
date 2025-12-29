import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MatchingRule } from "@/services/configuration-service";
import { Loader2 } from "lucide-react";

interface RuleEditDialogProps {
  rule: MatchingRule | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, updates: Partial<MatchingRule>) => Promise<void>;
}

export function RuleEditDialog({
  rule,
  open,
  onOpenChange,
  onSave,
}: RuleEditDialogProps) {
  const [formData, setFormData] = useState<Partial<MatchingRule>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when rule changes
  useState(() => {
    if (rule) {
      setFormData({
        name: rule.name,
        description: rule.description,
        fieldA: rule.fieldA,
        fieldB: rule.fieldB,
        matchType: rule.matchType,
        priority: rule.priority,
        isEnabled: rule.isEnabled,
      });
      setErrors({});
    }
  });

  const handleChange = (field: keyof MatchingRule, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name?.trim()) {
      newErrors.name = 'Rule name is required';
    }
    if (!formData.fieldA?.trim()) {
      newErrors.fieldA = 'Source field is required';
    }
    if (!formData.fieldB?.trim()) {
      newErrors.fieldB = 'Target field is required';
    }
    if (formData.priority !== undefined && (formData.priority < 1 || formData.priority > 10)) {
      newErrors.priority = 'Priority must be between 1 and 10';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!rule || !validate()) return;

    setIsSaving(true);
    try {
      await onSave(rule.id, formData);
      onOpenChange(false);
    } finally {
      setIsSaving(false);
    }
  };

  if (!rule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Matching Rule</DialogTitle>
          <DialogDescription>
            Modify the matching rule configuration. Changes will take effect on the next reconciliation run.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Rule Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Rule Name</Label>
            <Input
              id="name"
              value={formData.name || rule.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || rule.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="resize-none"
              rows={2}
            />
          </div>

          {/* Field Mapping */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fieldA">Source Field</Label>
              <Input
                id="fieldA"
                value={formData.fieldA || rule.fieldA}
                onChange={(e) => handleChange('fieldA', e.target.value)}
                className={errors.fieldA ? 'border-destructive' : ''}
                placeholder="e.g., booking.pnr"
              />
              {errors.fieldA && (
                <p className="text-xs text-destructive">{errors.fieldA}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="fieldB">Target Field</Label>
              <Input
                id="fieldB"
                value={formData.fieldB || rule.fieldB}
                onChange={(e) => handleChange('fieldB', e.target.value)}
                className={errors.fieldB ? 'border-destructive' : ''}
                placeholder="e.g., invoice.pnr"
              />
              {errors.fieldB && (
                <p className="text-xs text-destructive">{errors.fieldB}</p>
              )}
            </div>
          </div>

          {/* Match Type & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Match Type</Label>
              <Select
                value={formData.matchType || rule.matchType}
                onValueChange={(value) => handleChange('matchType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="exact">Exact Match</SelectItem>
                  <SelectItem value="fuzzy">Fuzzy Match</SelectItem>
                  <SelectItem value="numeric">Numeric Match</SelectItem>
                  <SelectItem value="date">Date Match</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority (1-10)</Label>
              <Input
                id="priority"
                type="number"
                min={1}
                max={10}
                value={formData.priority ?? rule.priority}
                onChange={(e) => handleChange('priority', parseInt(e.target.value))}
                className={errors.priority ? 'border-destructive' : ''}
              />
              {errors.priority && (
                <p className="text-xs text-destructive">{errors.priority}</p>
              )}
            </div>
          </div>

          {/* Enabled Toggle */}
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label>Rule Status</Label>
              <p className="text-xs text-muted-foreground">
                Disabled rules will be skipped during reconciliation
              </p>
            </div>
            <Switch
              checked={formData.isEnabled ?? rule.isEnabled}
              onCheckedChange={(checked) => handleChange('isEnabled', checked)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
