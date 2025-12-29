import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Save,
  Database,
  Settings,
  Clock,
  Users,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const reconciliationTypes = [
  { value: "bookings_invoicing", label: "Bookings vs Invoicing", description: "Match booking records against invoices" },
  { value: "supplier_statement", label: "Supplier Statement vs IWEEN", description: "Reconcile supplier statements with internal records" },
  { value: "cancellation_credit", label: "Cancellation vs Credit Note", description: "Match cancellations with credit notes" },
  { value: "agent_master", label: "Agent Master", description: "Reconcile agent records across systems" },
  { value: "payment_gateway", label: "Payment Gateway", description: "Match payment gateway logs with bank statements" },
  { value: "commission_earned", label: "Commission Earned", description: "Reconcile commission data with vendor reports" },
];

const dataSources = [
  { value: "order_system", label: "Order System", type: "database" },
  { value: "erp", label: "ERP", type: "database" },
  { value: "ext_vendor", label: "External Vendor", type: "api" },
  { value: "internal_db", label: "Internal Database", type: "database" },
  { value: "support_system", label: "Support System", type: "api" },
  { value: "accounting", label: "Accounting System", type: "database" },
  { value: "iween", label: "IWEEN", type: "database" },
  { value: "navision", label: "Navision", type: "database" },
  { value: "pg_logs", label: "PG Logs", type: "file" },
  { value: "bank_feed", label: "Bank Statement Feed", type: "sftp" },
  { value: "sales_data", label: "Sales Data", type: "database" },
  { value: "vendor_reports", label: "Vendor Reports", type: "api" },
];

const frequencies = [
  { value: "manual", label: "Manual (On-demand)" },
  { value: "hourly", label: "Hourly" },
  { value: "daily_morning", label: "Daily @ 04:00 AM" },
  { value: "daily_evening", label: "Daily @ 06:00 PM" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const toleranceUnits = [
  { value: "usd", label: "USD" },
  { value: "inr", label: "INR (₹)" },
  { value: "percent", label: "Percentage (%)" },
];

const jobFormSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(100, "Name must be less than 100 characters"),
  description: z.string().trim().max(500, "Description must be less than 500 characters").optional(),
  type: z.string().min(1, "Please select a reconciliation type"),
  sourceA: z.string().min(1, "Please select Source A"),
  sourceB: z.string().min(1, "Please select Source B"),
  frequency: z.string().min(1, "Please select a frequency"),
  toleranceValue: z.string().optional(),
  toleranceUnit: z.string().optional(),
  autoApproveEnabled: z.boolean(),
  autoApproveThreshold: z.string().optional(),
});

type JobFormData = z.infer<typeof jobFormSchema>;

export default function NewReconciliationJob() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState<JobFormData>({
    name: "",
    description: "",
    type: "",
    sourceA: "",
    sourceB: "",
    frequency: "daily_morning",
    toleranceValue: "0.05",
    toleranceUnit: "usd",
    autoApproveEnabled: false,
    autoApproveThreshold: "99",
  });

  const updateField = <K extends keyof JobFormData>(field: K, value: JobFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when field is updated
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    try {
      jobFormSchema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach((error) => {
          if (error.path[0]) {
            newErrors[error.path[0] as string] = error.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success("Reconciliation job created successfully");
    navigate("/reconciliations");
  };

  const handleCancel = () => {
    navigate("/reconciliations");
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto animate-fade-up">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleCancel}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Reconciliations
          </Button>
          <p className="text-sm text-muted-foreground mb-1">Home / Reconciliations / New Job</p>
          <h1 className="text-3xl font-semibold tracking-tight">Create New Reconciliation Job</h1>
          <p className="text-muted-foreground mt-1">
            Configure a new reconciliation job to match records across data sources.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Define the name and type of reconciliation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Job Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Daily Bank Reconciliation"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Reconciliation Type *</Label>
                  <Select value={formData.type} onValueChange={(v) => updateField("type", v)}>
                    <SelectTrigger className={errors.type ? "border-destructive" : ""}>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {reconciliationTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div>
                            <p>{type.label}</p>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.type}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the purpose and scope of this reconciliation..."
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Sources
              </CardTitle>
              <CardDescription>
                Select the primary and secondary data sources for matching
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Source A (Primary) *</Label>
                  <Select value={formData.sourceA} onValueChange={(v) => updateField("sourceA", v)}>
                    <SelectTrigger className={errors.sourceA ? "border-destructive" : ""}>
                      <SelectValue placeholder="Select primary source..." />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSources.map((source) => (
                        <SelectItem 
                          key={source.value} 
                          value={source.value}
                          disabled={source.value === formData.sourceB}
                        >
                          <div className="flex items-center gap-2">
                            <span>{source.label}</span>
                            <span className="text-xs text-muted-foreground">({source.type})</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.sourceA && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.sourceA}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Source B (Secondary) *</Label>
                  <Select value={formData.sourceB} onValueChange={(v) => updateField("sourceB", v)}>
                    <SelectTrigger className={errors.sourceB ? "border-destructive" : ""}>
                      <SelectValue placeholder="Select secondary source..." />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSources.map((source) => (
                        <SelectItem 
                          key={source.value} 
                          value={source.value}
                          disabled={source.value === formData.sourceA}
                        >
                          <div className="flex items-center gap-2">
                            <span>{source.label}</span>
                            <span className="text-xs text-muted-foreground">({source.type})</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.sourceB && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.sourceB}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule & Frequency */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Schedule & Frequency
              </CardTitle>
              <CardDescription>
                Configure when and how often the job should run
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Run Frequency *</Label>
                <Select value={formData.frequency} onValueChange={(v) => updateField("frequency", v)}>
                  <SelectTrigger className="max-w-xs">
                    <SelectValue placeholder="Select frequency..." />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencies.map((freq) => (
                      <SelectItem key={freq.value} value={freq.value}>
                        {freq.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Matching Rules */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Matching Rules & Tolerance
              </CardTitle>
              <CardDescription>
                Define tolerance thresholds and auto-approval settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Match Tolerance</Label>
                <div className="flex gap-2 max-w-xs">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.05"
                    value={formData.toleranceValue}
                    onChange={(e) => updateField("toleranceValue", e.target.value)}
                    className="flex-1"
                  />
                  <Select 
                    value={formData.toleranceUnit} 
                    onValueChange={(v) => updateField("toleranceUnit", v)}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {toleranceUnits.map((unit) => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-xs text-muted-foreground">
                  Records within this tolerance will be considered a match
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="auto-approve">Auto-Approve Matches</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically approve jobs that exceed the match threshold
                    </p>
                  </div>
                  <Switch
                    id="auto-approve"
                    checked={formData.autoApproveEnabled}
                    onCheckedChange={(checked) => updateField("autoApproveEnabled", checked)}
                  />
                </div>
                
                {formData.autoApproveEnabled && (
                  <div className="space-y-2 pl-0 md:pl-4">
                    <Label>Auto-Approve Threshold (%)</Label>
                    <div className="flex items-center gap-2 max-w-xs">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.autoApproveThreshold}
                        onChange={(e) => updateField("autoApproveThreshold", e.target.value)}
                        className="w-24"
                      />
                      <span className="text-sm text-muted-foreground">% match rate required</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="min-w-32"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">◌</span>
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Create Job
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
