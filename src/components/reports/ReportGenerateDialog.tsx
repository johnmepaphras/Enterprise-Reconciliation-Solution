import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { CalendarIcon, FileText, FileSpreadsheet, Table2, Loader2 } from "lucide-react";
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
  csv: { icon: Table2, label: 'CSV' },
};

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
  const [paramValues, setParamValues] = useState<Record<string, string | string[]>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!report) return;
    
    setIsGenerating(true);
    try {
      const parameters: Record<string, string> = {};
      
      if (dateRange?.from && dateRange?.to) {
        parameters['date-range'] = `${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`;
      }
      
      Object.entries(paramValues).forEach(([key, value]) => {
        parameters[key] = Array.isArray(value) ? value.join(', ') : value;
      });

      await onGenerate(report.id, selectedFormat, parameters);
      onOpenChange(false);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleParamChange = (paramId: string, value: string | string[]) => {
    setParamValues(prev => ({ ...prev, [paramId]: value }));
  };

  const handleMultiSelectToggle = (paramId: string, optionValue: string) => {
    const currentValues = (paramValues[paramId] as string[]) || [];
    const newValues = currentValues.includes(optionValue)
      ? currentValues.filter(v => v !== optionValue)
      : [...currentValues, optionValue];
    handleParamChange(paramId, newValues);
  };

  if (!report) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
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
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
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
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Dynamic parameters */}
          {report.parameters
            .filter(p => p.type !== 'date-range')
            .map(param => (
              <div key={param.id} className="space-y-2">
                <Label>{param.name}</Label>
                
                {param.type === 'select' && param.options && (
                  <Select
                    value={(paramValues[param.id] as string) || ''}
                    onValueChange={(value) => handleParamChange(param.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${param.name.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {param.options.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {param.type === 'multi-select' && param.options && (
                  <div className="grid grid-cols-2 gap-2">
                    {param.options.map(opt => (
                      <div key={opt.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${param.id}-${opt.value}`}
                          checked={((paramValues[param.id] as string[]) || []).includes(opt.value)}
                          onCheckedChange={() => handleMultiSelectToggle(param.id, opt.value)}
                        />
                        <label
                          htmlFor={`${param.id}-${opt.value}`}
                          className="text-sm cursor-pointer"
                        >
                          {opt.label}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

          {/* Format selection */}
          <div className="space-y-2">
            <Label>Output Format</Label>
            <div className="flex gap-2">
              {report.formats.map(fmt => {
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
