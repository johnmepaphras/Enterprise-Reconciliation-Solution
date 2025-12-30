import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ReportTemplate, ReportFormat } from "@/services/report-service";
import { format } from "date-fns";
import { CalendarIcon, FileText, FileSpreadsheet, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";

interface ReportGenerateDialogProps {
  report: ReportTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (templateId: string, format: ReportFormat, parameters: Record<string, string>) => Promise<void>;
}

const formatConfig: Record<ReportFormat, { icon: React.ElementType; label: string }> = {
  pdf: { icon: FileText, label: 'PDF' },
  excel: { icon: FileSpreadsheet, label: 'Excel' },
  csv: { icon: FileSpreadsheet, label: 'CSV' },
};

// Reconciliation types for the multi-select
const reconciliationTypes = [
  { label: 'Booking vs Invoice', value: 'booking_invoice' },
  { label: 'Supplier Statement', value: 'supplier_statement' },
  { label: 'Cancellation vs Credit', value: 'cancellation_credit' },
  { label: 'Agent Master', value: 'agent_master' },
  { label: 'Payment Gateway', value: 'payment_gateway' },
  { label: 'Commission Earned', value: 'commission_earned' },
];

export function ReportGenerateDialog({
  report,
  open,
  onOpenChange,
  onGenerate,
}: ReportGenerateDialogProps) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(Date.now() - 30 * 24 * 3600000),
    to: new Date(),
  });
  const [selectedFormat, setSelectedFormat] = useState<ReportFormat>('pdf');
  const [selectedReconTypes, setSelectedReconTypes] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!report) return;
    
    setIsGenerating(true);
    try {
      const parameters: Record<string, string> = {};
      
      if (dateRange?.from && dateRange?.to) {
        parameters['date-range'] = `${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`;
      }
      
      if (selectedReconTypes.length > 0) {
        parameters['recon-type'] = selectedReconTypes
          .map(v => reconciliationTypes.find(t => t.value === v)?.label || v)
          .join(', ');
      }

      await onGenerate(report.id, selectedFormat, parameters);
      onOpenChange(false);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReconTypeToggle = (value: string) => {
    setSelectedReconTypes(prev => 
      prev.includes(value) 
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  // Check if this report has reconciliation type parameter
  const hasReconTypeParam = report?.parameters.some(p => p.id === 'recon-type');

  if (!report) return null;

  // Only show formats that the report supports
  const availableFormats = report.formats.filter(f => f === 'pdf' || f === 'excel');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Generate Report</DialogTitle>
          <DialogDescription>
            {report.name} - Configure parameters and select output format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date Range */}
          <div className="space-y-2">
            <Label>Date Range</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "MMM d, yyyy")} -{" "}
                        {format(dateRange.to, "MMM d, yyyy")}
                      </>
                    ) : (
                      format(dateRange.from, "MMM d, yyyy")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Reconciliation Type - only show if report has this parameter */}
          {hasReconTypeParam && (
            <div className="space-y-3">
              <Label>Reconciliation Type</Label>
              <div className="grid grid-cols-2 gap-3">
                {reconciliationTypes.map(type => (
                  <div key={type.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`recon-${type.value}`}
                      checked={selectedReconTypes.includes(type.value)}
                      onCheckedChange={() => handleReconTypeToggle(type.value)}
                    />
                    <label
                      htmlFor={`recon-${type.value}`}
                      className="text-sm cursor-pointer leading-tight"
                    >
                      {type.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Output Format */}
          <div className="space-y-2">
            <Label>Output Format</Label>
            <div className="flex gap-2">
              {availableFormats.map(fmt => {
                const config = formatConfig[fmt];
                const Icon = config.icon;
                return (
                  <Button
                    key={fmt}
                    type="button"
                    variant={selectedFormat === fmt ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => setSelectedFormat(fmt)}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {config.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Estimated time */}
          <p className="text-sm text-muted-foreground">
            Estimated generation time: {report.estimatedTime}
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isGenerating}>
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={isGenerating || !dateRange?.from || !dateRange?.to}>
            {isGenerating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Generate Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}