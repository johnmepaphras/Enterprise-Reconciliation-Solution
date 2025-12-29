import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  ArrowLeft, 
  Play,
  Save,
  Upload,
  Database,
  Globe,
  Server,
  FileSpreadsheet,
  CheckCircle2,
  X,
  Clock,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const templates = [
  { value: "bookings_invoicing", label: "Bookings vs Invoicing", description: "Match booking records against invoices using PNR/Ticket Number" },
  { value: "supplier_statement", label: "Supplier Statement vs IWEEN", description: "Reconcile supplier statements with internal records" },
  { value: "cancellation_credit", label: "Cancellation vs Credit Note", description: "Match cancellations with credit notes" },
  { value: "agent_master", label: "Agent Master", description: "Reconcile agent records across systems using PAN matching" },
  { value: "payment_gateway", label: "Payment Gateway", description: "Match payment gateway logs with bank statements via UTR" },
  { value: "commission_earned", label: "Commission Earned", description: "Reconcile commission data with vendor reports" },
];

interface UploadedFile {
  name: string;
  rowCount: number;
  status: "ready" | "processing" | "error";
}

export default function NewReconciliationJob() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  
  // Form state
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [sourceAType, setSourceAType] = useState("file");
  const [sourceBType, setSourceBType] = useState("file");
  const [sourceAFile, setSourceAFile] = useState<UploadedFile | null>(null);
  const [sourceBFile, setSourceBFile] = useState<UploadedFile | null>({
    name: "Invoice_Statement_Oct23.xlsx",
    rowCount: 1042,
    status: "ready"
  });
  
  // Job Parameters
  const [jobName, setJobName] = useState("");
  const [matchTolerance, setMatchTolerance] = useState("0.05");
  const [toleranceUnit, setToleranceUnit] = useState("usd");
  const [autoApprove, setAutoApprove] = useState(false);
  const [autoApproveThreshold, setAutoApproveThreshold] = useState("99");

  const handleFileUpload = (source: "A" | "B") => {
    // Simulate file upload
    const mockFile: UploadedFile = {
      name: source === "A" ? "Bookings_Data_Oct23.csv" : "Invoice_Statement_Oct23.xlsx",
      rowCount: source === "A" ? 14205 : 1042,
      status: "ready"
    };
    
    if (source === "A") {
      setSourceAFile(mockFile);
    } else {
      setSourceBFile(mockFile);
    }
    toast.success(`File uploaded successfully`);
  };

  const removeFile = (source: "A" | "B") => {
    if (source === "A") {
      setSourceAFile(null);
    } else {
      setSourceBFile(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTemplate) {
      toast.error("Please select a reconciliation template");
      return;
    }
    if (!sourceAFile && sourceAType === "file") {
      toast.error("Please upload Source A data");
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    toast.success("Reconciliation job initiated successfully");
    navigate("/reconciliations");
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success("Job saved as draft");
    setIsSavingDraft(false);
  };

  const handleCancel = () => {
    navigate("/reconciliations");
  };

  // Estimate processing time based on row counts
  const estimatedTime = () => {
    const totalRows = (sourceAFile?.rowCount || 0) + (sourceBFile?.rowCount || 0);
    if (totalRows === 0) return null;
    const minutes = Math.max(1, Math.ceil(totalRows / 10000));
    return `${minutes} min`;
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-5xl mx-auto pb-24 animate-fade-up">
            {/* Header */}
            <div className="mb-8">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleCancel}
                className="mb-4 -ml-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <p className="text-sm text-muted-foreground mb-1">
                Home / Reconciliation Jobs / Create New
              </p>
              <h1 className="text-3xl font-semibold tracking-tight">Create New Reconciliation Job</h1>
              <p className="text-muted-foreground mt-1">
                Configure data sources and matching rules to initiate a new reconciliation process.
              </p>
            </div>

            {/* Step 1: Select Template */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-7 w-7 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <h2 className="text-lg font-semibold">Select Template</h2>
              </div>
              <div className="rounded-lg border border-border bg-card p-6">
                <Label className="text-sm text-muted-foreground mb-2 block">Reconciliation Template</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger className="max-w-md bg-muted/50">
                    <SelectValue placeholder="Select a template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template.value} value={template.value}>
                        {template.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-3">
                  Templates pre-configure matching rules and column mapping.
                </p>
              </div>
            </div>

            {/* Step 2: Data Ingestion */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-7 w-7 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <h2 className="text-lg font-semibold">Data Ingestion</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Source A */}
                <div className="rounded-lg border border-border bg-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Source A (Internal)</span>
                    </div>
                    <Badge variant="outline" className="text-destructive border-destructive/30 bg-destructive/10">
                      Required
                    </Badge>
                  </div>
                  
                  <Tabs value={sourceAType} onValueChange={setSourceAType} className="mb-4">
                    <TabsList className="bg-muted/50">
                      <TabsTrigger value="file" className="text-xs">File Upload</TabsTrigger>
                      <TabsTrigger value="database" className="text-xs">Database</TabsTrigger>
                      <TabsTrigger value="api" className="text-xs">API</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {sourceAType === "file" && (
                    <>
                      {!sourceAFile ? (
                        <div 
                          className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
                          onClick={() => handleFileUpload("A")}
                        >
                          <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                          <p className="text-sm font-medium">Click to upload or drag and drop</p>
                          <p className="text-xs text-muted-foreground mt-1">CSV, XLSX or JSON (max 50MB)</p>
                        </div>
                      ) : (
                        <div className="border border-border rounded-lg p-4 bg-muted/30">
                          <div className="flex items-start gap-3">
                            <FileSpreadsheet className="h-8 w-8 text-accent shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{sourceAFile.name}</p>
                              <div className="flex items-center gap-1 text-xs text-success mt-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Ready to process ({sourceAFile.rowCount.toLocaleString()} rows)
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="mt-2 h-auto p-0 text-muted-foreground"
                            onClick={() => removeFile("A")}
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </>
                  )}

                  {sourceAType === "database" && (
                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Connection</Label>
                        <Select>
                          <SelectTrigger className="mt-1 bg-muted/50">
                            <SelectValue placeholder="Select database connection..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="erp">ERP Database</SelectItem>
                            <SelectItem value="order">Order System DB</SelectItem>
                            <SelectItem value="iween">IWEEN Database</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Table / Query</Label>
                        <Input placeholder="Enter table name or SQL query..." className="mt-1 bg-muted/50" />
                      </div>
                    </div>
                  )}

                  {sourceAType === "api" && (
                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">API Endpoint</Label>
                        <Input placeholder="https://api.example.com/data" className="mt-1 bg-muted/50" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Authentication</Label>
                        <Select>
                          <SelectTrigger className="mt-1 bg-muted/50">
                            <SelectValue placeholder="Select auth method..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Authentication</SelectItem>
                            <SelectItem value="bearer">Bearer Token</SelectItem>
                            <SelectItem value="api_key">API Key</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Source B */}
                <div className="rounded-lg border border-border bg-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Source B (Counterparty)</span>
                    </div>
                    <Badge variant="outline" className="text-destructive border-destructive/30 bg-destructive/10">
                      Required
                    </Badge>
                  </div>
                  
                  <Tabs value={sourceBType} onValueChange={setSourceBType} className="mb-4">
                    <TabsList className="bg-muted/50">
                      <TabsTrigger value="file" className="text-xs">File Upload</TabsTrigger>
                      <TabsTrigger value="sftp" className="text-xs">SFTP</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {sourceBType === "file" && (
                    <>
                      {!sourceBFile ? (
                        <div 
                          className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
                          onClick={() => handleFileUpload("B")}
                        >
                          <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                          <p className="text-sm font-medium">Click to upload or drag and drop</p>
                          <p className="text-xs text-muted-foreground mt-1">CSV, XLSX or JSON (max 50MB)</p>
                        </div>
                      ) : (
                        <div className="border border-border rounded-lg p-4 bg-muted/30">
                          <div className="flex items-start gap-3">
                            <FileSpreadsheet className="h-8 w-8 text-accent shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{sourceBFile.name}</p>
                              <div className="flex items-center gap-1 text-xs text-success mt-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Ready to process ({sourceBFile.rowCount.toLocaleString()} rows)
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="mt-2 h-auto p-0 text-muted-foreground"
                            onClick={() => removeFile("B")}
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </>
                  )}

                  {sourceBType === "sftp" && (
                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">SFTP Server</Label>
                        <Select>
                          <SelectTrigger className="mt-1 bg-muted/50">
                            <SelectValue placeholder="Select SFTP connection..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bank">Bank Statement SFTP</SelectItem>
                            <SelectItem value="vendor">Vendor Reports SFTP</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">File Path</Label>
                        <Input placeholder="/incoming/statements/*.csv" className="mt-1 bg-muted/50" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Job Parameters */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-7 w-7 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <h2 className="text-lg font-semibold">Job Parameters</h2>
              </div>
              <div className="rounded-lg border border-border bg-card p-6 space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <Label className="text-sm text-muted-foreground">Job Name (Optional)</Label>
                    <Input 
                      placeholder="e.g., October 2024 Bank Reconciliation"
                      value={jobName}
                      onChange={(e) => setJobName(e.target.value)}
                      className="mt-2 bg-muted/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Match Tolerance</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={matchTolerance}
                        onChange={(e) => setMatchTolerance(e.target.value)}
                        className="flex-1 bg-muted/50"
                      />
                      <Select value={toleranceUnit} onValueChange={setToleranceUnit}>
                        <SelectTrigger className="w-24 bg-muted/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="usd">USD</SelectItem>
                          <SelectItem value="inr">INR</SelectItem>
                          <SelectItem value="percent">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between py-4 border-t border-border">
                  <div>
                    <p className="font-medium text-sm">Auto-Approve Matches</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Automatically approve jobs exceeding the match threshold
                    </p>
                  </div>
                  <Switch
                    checked={autoApprove}
                    onCheckedChange={setAutoApprove}
                  />
                </div>

                {autoApprove && (
                  <div className="pl-0 md:pl-4">
                    <Label className="text-sm text-muted-foreground">Auto-Approve Threshold</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={autoApproveThreshold}
                        onChange={(e) => setAutoApproveThreshold(e.target.value)}
                        className="w-20 bg-muted/50"
                      />
                      <span className="text-sm text-muted-foreground">% match rate required</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="border-t border-border bg-card px-6 py-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {estimatedTime() ? (
                <>
                  <Clock className="h-4 w-4" />
                  <span>Estimating {estimatedTime()} processing time</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4" />
                  <span>Upload data to estimate processing time</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                onClick={handleCancel}
                disabled={isSubmitting || isSavingDraft}
              >
                Cancel
              </Button>
              <Button 
                variant="outline"
                onClick={handleSaveDraft}
                disabled={isSubmitting || isSavingDraft}
              >
                {isSavingDraft ? (
                  <>
                    <span className="animate-spin mr-2">◌</span>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save as Draft
                  </>
                )}
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting || isSavingDraft}
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin mr-2">◌</span>
                    Initiating...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Initiate Job
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
