import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Paperclip, X, Upload } from "lucide-react";
import { 
  ExceptionType, 
  ExceptionSeverity,
  exceptionTypeLabels,
  exceptionSeverityLabels 
} from "@/types/exception";

const manualExceptionSchema = z.object({
  reference: z.string().trim().min(1, "Reference is required").max(50, "Reference must be less than 50 characters"),
  source: z.string().min(1, "Source system is required"),
  type: z.string().min(1, "Exception type is required"),
  severity: z.string().min(1, "Severity is required"),
  ledgerAmount: z.string().min(1, "Ledger amount is required").refine(
    (val) => !isNaN(parseFloat(val)),
    "Must be a valid number"
  ),
  bankAmount: z.string().min(1, "Bank amount is required").refine(
    (val) => !isNaN(parseFloat(val)),
    "Must be a valid number"
  ),
  description: z.string().trim().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
});

type ManualExceptionFormData = z.infer<typeof manualExceptionSchema>;

interface ManualExceptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ManualExceptionFormData & { attachments: File[] }) => void;
  isSubmitting?: boolean;
}

const sourceOptions = [
  { value: "sap_ledger", label: "SAP Ledger" },
  { value: "internal_nostro", label: "Internal Nostro" },
  { value: "swift_gateway", label: "Swift Gateway" },
  { value: "trade_repository", label: "Trade Repository" },
  { value: "payment_gateway", label: "Payment Gateway" },
];

export function ManualExceptionDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: ManualExceptionDialogProps) {
  const [attachments, setAttachments] = useState<File[]>([]);

  const form = useForm<ManualExceptionFormData>({
    resolver: zodResolver(manualExceptionSchema),
    defaultValues: {
      reference: "",
      source: "",
      type: "",
      severity: "",
      ledgerAmount: "",
      bankAmount: "",
      description: "",
    },
  });

  const ledgerAmount = parseFloat(form.watch("ledgerAmount") || "0");
  const bankAmount = parseFloat(form.watch("bankAmount") || "0");
  const variance = !isNaN(ledgerAmount) && !isNaN(bankAmount) 
    ? Math.abs(ledgerAmount - bankAmount) 
    : 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setAttachments((prev) => [...prev, ...newFiles].slice(0, 5));
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (data: ManualExceptionFormData) => {
    onSubmit({ ...data, attachments });
    form.reset();
    setAttachments([]);
  };

  const handleClose = () => {
    form.reset();
    setAttachments([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Manual Exception</DialogTitle>
          <DialogDescription>
            Enter exception details manually for items not captured by automated reconciliation.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
            {/* Reference & Source Row */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Reference</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., TXN-2024-001234" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Source System</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select source" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sourceOptions.map((source) => (
                          <SelectItem key={source.value} value={source.value}>
                            {source.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Type & Severity Row */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exception Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(Object.keys(exceptionTypeLabels) as ExceptionType[]).map((type) => (
                          <SelectItem key={type} value={type}>
                            {exceptionTypeLabels[type]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Severity</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select severity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(Object.keys(exceptionSeverityLabels) as ExceptionSeverity[]).map((sev) => (
                          <SelectItem key={sev} value={sev}>
                            {exceptionSeverityLabels[sev]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Amount Fields */}
            <div className="space-y-4">
              <p className="text-sm font-medium">Break Context</p>
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="ledgerAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ledger Amount</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            className="pl-7"
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bankAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Amount</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            className="pl-7"
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div>
                  <FormLabel>Variance</FormLabel>
                  <div className="h-10 px-3 py-2 rounded-md border bg-muted/50 flex items-center">
                    <span className={variance > 0 ? "text-destructive font-medium" : "text-muted-foreground"}>
                      ${variance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the exception and any relevant context..."
                      className="min-h-[80px] resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Attachments */}
            <div className="space-y-3">
              <FormLabel>Attachments (Optional)</FormLabel>
              <div className="border border-dashed rounded-lg p-4">
                <label className="flex flex-col items-center justify-center cursor-pointer gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload or drag and drop
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PDF, CSV, XLSX, DOC (Max 5 files)
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    multiple
                    accept=".pdf,.csv,.xlsx,.xls,.doc,.docx"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate max-w-[300px]">{file.name}</span>
                        <span className="text-muted-foreground">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Exception"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
