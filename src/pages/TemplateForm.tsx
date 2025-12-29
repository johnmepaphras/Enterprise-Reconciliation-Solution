import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Save,
  Info,
  Database,
  Link2,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { templateService } from "@/services/template-service";
import { mockDataSources, mockBusinessUnits, mockFieldsSourceA, mockFieldsSourceB } from "@/data/mock-templates";
import { MatchKey, MatchType, TemplateType } from "@/types/template";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

const matchTypes: { value: MatchType; label: string }[] = [
  { value: "exact", label: "Exact Match" },
  { value: "fuzzy", label: "Fuzzy Match" },
  { value: "contains", label: "Contains" },
  { value: "range", label: "Range" },
];

const templateTypes: { value: TemplateType; label: string }[] = [
  { value: "financial", label: "Financial" },
  { value: "operational", label: "Operational" },
  { value: "transactional", label: "Transactional" },
];

interface TemplateFormProps {
  mode: "create" | "edit";
}

export default function TemplateForm({ mode = "create" }: TemplateFormProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const isEditMode = mode === "edit" && !!id;
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "financial" as TemplateType,
    businessUnit: "",
    sourceA: "",
    sourceB: "",
  });

  const [matchKeys, setMatchKeys] = useState<MatchKey[]>([
    {
      id: "mk-1",
      fieldSourceA: "",
      matchType: "exact",
      fieldSourceB: "",
      caseSensitive: true,
    },
  ]);

  // Fetch existing template data for edit mode
  const { data: existingTemplate, isLoading: isLoadingTemplate } = useQuery({
    queryKey: ["template", id],
    queryFn: () => templateService.getTemplateById(id!),
    enabled: isEditMode,
  });

  // Populate form when template data is loaded
  useEffect(() => {
    if (existingTemplate) {
      setFormData({
        name: existingTemplate.name,
        description: existingTemplate.description,
        type: existingTemplate.type,
        businessUnit: existingTemplate.businessUnit || "",
        sourceA: existingTemplate.sourceA.id,
        sourceB: existingTemplate.sourceB.id,
      });
      setMatchKeys(existingTemplate.matchKeys.length > 0 
        ? existingTemplate.matchKeys 
        : [{
            id: "mk-1",
            fieldSourceA: "",
            matchType: "exact",
            fieldSourceB: "",
            caseSensitive: true,
          }]
      );
    }
  }, [existingTemplate]);

  const internalSources = mockDataSources.filter(s => s.type === "internal");
  const externalSources = mockDataSources.filter(s => s.type === "external");

  const createMutation = useMutation({
    mutationFn: () => templateService.createTemplate({
      name: formData.name,
      description: formData.description,
      type: formData.type,
      status: "draft",
      businessUnit: formData.businessUnit,
      sourceA: {
        id: formData.sourceA,
        name: mockDataSources.find(s => s.id === formData.sourceA)?.name || "",
        type: "internal",
      },
      sourceB: {
        id: formData.sourceB,
        name: mockDataSources.find(s => s.id === formData.sourceB)?.name || "",
        type: "external",
      },
      matchKeys: matchKeys.filter(mk => mk.fieldSourceA && mk.fieldSourceB),
      createdBy: user?.name || "Unknown",
      modifiedBy: user?.name || "Unknown",
    }),
    onSuccess: () => {
      toast.success("Template created successfully");
      navigate("/templates");
    },
    onError: () => {
      toast.error("Failed to create template");
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => templateService.updateTemplate(id!, {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      businessUnit: formData.businessUnit,
      sourceA: {
        id: formData.sourceA,
        name: mockDataSources.find(s => s.id === formData.sourceA)?.name || "",
        type: "internal",
      },
      sourceB: {
        id: formData.sourceB,
        name: mockDataSources.find(s => s.id === formData.sourceB)?.name || "",
        type: "external",
      },
      matchKeys: matchKeys.filter(mk => mk.fieldSourceA && mk.fieldSourceB),
      modifiedBy: user?.name || "Unknown",
    }),
    onSuccess: () => {
      toast.success("Template updated successfully");
      navigate("/templates");
    },
    onError: () => {
      toast.error("Failed to update template");
    },
  });

  const handleAddMatchKey = () => {
    setMatchKeys(prev => [
      ...prev,
      {
        id: `mk-${Date.now()}`,
        fieldSourceA: "",
        matchType: "exact",
        fieldSourceB: "",
        caseSensitive: false,
      },
    ]);
  };

  const handleRemoveMatchKey = (keyId: string) => {
    if (matchKeys.length > 1) {
      setMatchKeys(prev => prev.filter(mk => mk.id !== keyId));
    }
  };

  const handleMatchKeyChange = (keyId: string, field: keyof MatchKey, value: string | boolean) => {
    setMatchKeys(prev =>
      prev.map(mk => (mk.id === keyId ? { ...mk, [field]: value } : mk))
    );
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a template name");
      return;
    }
    if (!formData.sourceA || !formData.sourceB) {
      toast.error("Please select both data sources");
      return;
    }
    if (!matchKeys.some(mk => mk.fieldSourceA && mk.fieldSourceB)) {
      toast.error("Please configure at least one match key");
      return;
    }
    
    if (isEditMode) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEditMode && isLoadingTemplate) {
    return (
      <RequirePermission permission="isAdmin" showAccessDenied>
        <AppLayout>
          <div className="flex-1 space-y-6 p-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </div>
        </AppLayout>
      </RequirePermission>
    );
  }

  return (
    <RequirePermission permission="isAdmin" showAccessDenied>
      <AppLayout>
        <div className="flex-1 space-y-6 p-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <button
                  onClick={() => navigate("/templates")}
                  className="hover:text-foreground transition-colors"
                >
                  Templates
                </button>
                <span>/</span>
                <span className="text-foreground">
                  {isEditMode ? "Edit Template" : "Create New Template"}
                </span>
              </div>
              <h1 className="text-2xl font-semibold text-foreground">
                {isEditMode ? "Edit Template" : "Create New Template"}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isEditMode 
                  ? "Update the reconciliation logic configuration."
                  : "Configure reconciliation logic for a new financial pair."
                }
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => navigate("/templates")}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isPending}
                className="gap-2"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {isEditMode ? "Update Template" : "Save Template"}
              </Button>
            </div>
          </div>

          {/* Template Details */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4 text-primary" />
                Template Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Weekly GDS Reconciliation"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessUnit">Business Unit (Optional)</Label>
                  <Select
                    value={formData.businessUnit}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, businessUnit: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select business unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockBusinessUnits.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Template Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: TemplateType) => setFormData(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {templateTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the purpose of this reconciliation template..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Source Configuration */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Database className="h-4 w-4 text-primary" />
                Data Source Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                {/* Source A */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                      SOURCE A
                    </Label>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                      Internal
                    </Badge>
                  </div>
                  <Select
                    value={formData.sourceA}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sourceA: value }))}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select internal source" />
                    </SelectTrigger>
                    <SelectContent>
                      {internalSources.map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Select the primary dataset for comparison.
                  </p>
                </div>

                {/* Source B */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                      SOURCE B
                    </Label>
                    <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                      External
                    </Badge>
                  </div>
                  <Select
                    value={formData.sourceB}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sourceB: value }))}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select external source" />
                    </SelectTrigger>
                    <SelectContent>
                      {externalSources.map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Select the secondary dataset to reconcile against.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Matching Logic */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Link2 className="h-4 w-4 text-primary" />
                  Matching Logic
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleAddMatchKey}
                  className="text-primary hover:text-primary"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Match Key
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {matchKeys.map((matchKey) => (
                <div
                  key={matchKey.id}
                  className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 items-end p-4 rounded-lg bg-muted/50"
                >
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Field (Source A)</Label>
                    <Select
                      value={matchKey.fieldSourceA}
                      onValueChange={(value) =>
                        handleMatchKeyChange(matchKey.id, "fieldSourceA", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockFieldsSourceA.map((field) => (
                          <SelectItem key={field} value={field}>
                            {field}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Match Type</Label>
                    <Select
                      value={matchKey.matchType}
                      onValueChange={(value: MatchType) =>
                        handleMatchKeyChange(matchKey.id, "matchType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {matchTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Field (Source B)</Label>
                    <Select
                      value={matchKey.fieldSourceB}
                      onValueChange={(value) =>
                        handleMatchKeyChange(matchKey.id, "fieldSourceB", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockFieldsSourceB.map((field) => (
                          <SelectItem key={field} value={field}>
                            {field}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-2 pb-1">
                    <Switch
                      checked={matchKey.caseSensitive}
                      onCheckedChange={(checked) =>
                        handleMatchKeyChange(matchKey.id, "caseSensitive", checked)
                      }
                    />
                    <Label className="text-xs whitespace-nowrap">Case Sensitive</Label>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveMatchKey(matchKey.id)}
                    disabled={matchKeys.length === 1}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    </RequirePermission>
  );
}
