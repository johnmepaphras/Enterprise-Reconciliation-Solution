import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportGenerateDialog } from "@/components/reports/ReportGenerateDialog";
import { reportService, ReportTemplate, ReportFormat, ReportCategory, GeneratedReport } from "@/services/report-service";
import { toast } from "sonner";
import { 
  Download, 
  Clock,
  CalendarDays,
  Play,
  FileText,
  FileSpreadsheet,
  Table2,
  BarChart3,
  AlertTriangle,
  Shield,
  TrendingUp,
  IndianRupee,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { cn } from "@/lib/utils";

const categoryConfig: Record<ReportCategory, { label: string; icon: React.ElementType; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  reconciliation: { label: 'Reconciliation', icon: BarChart3, variant: 'secondary' },
  exception: { label: 'Exception', icon: AlertTriangle, variant: 'outline' },
  compliance: { label: 'Compliance', icon: Shield, variant: 'outline' },
  performance: { label: 'Performance', icon: TrendingUp, variant: 'outline' },
  financial: { label: 'Financial', icon: IndianRupee, variant: 'outline' },
};

const formatIcons: Record<ReportFormat, React.ElementType> = {
  pdf: FileText,
  excel: FileSpreadsheet,
  csv: Table2,
};

const frequencyIcons: Record<string, React.ElementType> = {
  daily: CalendarDays,
  weekly: CalendarDays,
  monthly: CalendarDays,
  'on-demand': Play,
};

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportTemplate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'generated'>('templates');
  const [activeCategory, setActiveCategory] = useState<'all' | ReportCategory>('all');

  const { 
    data: templates,
    isLoading: templatesLoading,
  } = useQuery({
    queryKey: ['report-templates'],
    queryFn: () => reportService.getReportTemplates(),
  });

  const { 
    data: generatedReports, 
    isLoading: reportsLoading,
    refetch: refetchReports,
  } = useQuery({
    queryKey: ['generated-reports'],
    queryFn: () => reportService.getGeneratedReports(),
  });

  const { 
    data: metrics,
    isLoading: metricsLoading,
  } = useQuery({
    queryKey: ['report-metrics'],
    queryFn: () => reportService.getReportMetrics(),
  });

  const handleGenerateClick = (report: ReportTemplate) => {
    setSelectedReport(report);
    setDialogOpen(true);
  };

  const handleGenerateSubmit = async (templateId: string, format: ReportFormat, parameters: Record<string, string>) => {
    const result = await reportService.generateReport(templateId, format, parameters);
    if (result.success) {
      toast.success(result.message);
      refetchReports();
    } else {
      toast.error('Failed to generate report');
    }
  };

  const handleDownload = async (reportId: string) => {
    const result = await reportService.downloadReport(reportId);
    if (result.success) {
      toast.success('Download started');
    }
  };

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    if (!templates) return { all: 0, reconciliation: 0, exception: 0, compliance: 0, performance: 0, financial: 0 };
    return {
      all: templates.length,
      reconciliation: templates.filter(t => t.category === 'reconciliation').length,
      exception: templates.filter(t => t.category === 'exception').length,
      compliance: templates.filter(t => t.category === 'compliance').length,
      performance: templates.filter(t => t.category === 'performance').length,
      financial: templates.filter(t => t.category === 'financial').length,
    };
  }, [templates]);

  // Filter templates by category
  const filteredTemplates = useMemo(() => {
    if (!templates) return [];
    if (activeCategory === 'all') return templates;
    return templates.filter(t => t.category === activeCategory);
  }, [templates, activeCategory]);

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1">
            Generate and export reconciliation reports and analytics.
          </p>
        </div>

        {/* KPI Stats Row */}
        <div className="flex items-stretch gap-4">
          {/* Total Generated */}
          <Card className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {metricsLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{metrics?.totalReportsGenerated?.toLocaleString() || '0'}</p>
                )}
                <p className="text-xs text-muted-foreground">Total Generated</p>
              </div>
            </CardContent>
          </Card>

          {/* This Month */}
          <Card className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {metricsLoading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <p className="text-2xl font-bold">{metrics?.reportsThisMonth || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">This Month</p>
              </div>
            </CardContent>
          </Card>

          {/* Avg. Time */}
          <Card className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {metricsLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{metrics?.averageGenerationTime || '0 min'}</p>
                )}
                <p className="text-xs text-muted-foreground">Avg. Time</p>
              </div>
            </CardContent>
          </Card>

          {/* Most Popular */}
          <Card className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {metricsLoading ? (
                  <Skeleton className="h-7 w-32" />
                ) : (
                  <p className="text-lg font-semibold truncate max-w-[160px]">{metrics?.mostPopularReport || '-'}</p>
                )}
                <p className="text-xs text-muted-foreground">Most Popular</p>
              </div>
            </CardContent>
          </Card>

          {/* Scheduled */}
          <Card className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {metricsLoading ? (
                  <Skeleton className="h-7 w-8" />
                ) : (
                  <p className="text-2xl font-bold">{metrics?.scheduledReports || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Scheduled</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'templates' | 'generated')}>
          <TabsList className="bg-muted/50">
            <TabsTrigger value="templates">Report Templates</TabsTrigger>
            <TabsTrigger value="generated">Generated Reports</TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab === 'templates' && (
          <>
            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant={activeCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                className="rounded-full"
                onClick={() => setActiveCategory('all')}
              >
                <BarChart3 className="h-4 w-4 mr-1.5" />
                All Reports
                <Badge variant="secondary" className="ml-2 bg-background/20 text-inherit">
                  {categoryCounts.all}
                </Badge>
              </Button>
              {(Object.keys(categoryConfig) as ReportCategory[]).map(cat => {
                const config = categoryConfig[cat];
                const Icon = config.icon;
                return (
                  <Button
                    key={cat}
                    variant={activeCategory === cat ? 'default' : 'outline'}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setActiveCategory(cat)}
                  >
                    <Icon className="h-4 w-4 mr-1.5" />
                    {config.label}
                    <span className="ml-2 text-muted-foreground">{categoryCounts[cat]}</span>
                  </Button>
                );
              })}
            </div>

            {/* Report Template Cards Grid */}
            {templatesLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-5 space-y-4">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-9 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredTemplates.map(template => {
                  const catConfig = categoryConfig[template.category];
                  const FreqIcon = frequencyIcons[template.frequency] || CalendarDays;
                  
                  return (
                    <Card key={template.id} className="flex flex-col">
                      <CardContent className="p-5 flex flex-col flex-1">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-semibold text-base">{template.name}</h3>
                          <Badge variant={catConfig.variant} className="shrink-0 text-xs">
                            {catConfig.label}
                          </Badge>
                        </div>
                        
                        {/* Description */}
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {template.description}
                        </p>
                        
                        {/* Meta Row */}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1.5">
                            <FreqIcon className="h-3.5 w-3.5" />
                            {template.frequency.charAt(0).toUpperCase() + template.frequency.slice(1)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            {template.estimatedTime}
                          </span>
                        </div>
                        
                        {/* Formats */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs text-muted-foreground">Formats:</span>
                          <div className="flex gap-1.5">
                            {template.formats.map(fmt => {
                              const Icon = formatIcons[fmt];
                              return (
                                <Badge key={fmt} variant="outline" className="text-xs px-2 py-0.5 gap-1">
                                  <Icon className="h-3 w-3" />
                                  {fmt.toUpperCase()}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Last Generated */}
                        <p className="text-xs text-muted-foreground mb-4">
                          {template.lastGenerated 
                            ? `Last generated ${formatDistanceToNow(new Date(template.lastGenerated), { addSuffix: true })}`
                            : 'Never generated'
                          }
                        </p>
                        
                        {/* Generate Button */}
                        <Button 
                          className="w-full mt-auto gap-2"
                          onClick={() => handleGenerateClick(template)}
                        >
                          <Play className="h-4 w-4" />
                          Generate Report
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'generated' && (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs uppercase">Report Name</TableHead>
                    <TableHead className="text-xs uppercase">Generated</TableHead>
                    <TableHead className="text-xs uppercase">Generated By</TableHead>
                    <TableHead className="text-xs uppercase">Format</TableHead>
                    <TableHead className="text-xs uppercase">Status</TableHead>
                    <TableHead className="text-xs uppercase text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : !generatedReports?.length ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No reports generated yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    generatedReports.map((report) => {
                      const FormatIcon = formatIcons[report.format];
                      return (
                        <TableRow key={report.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                                <FormatIcon className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="font-medium">{report.templateName}</p>
                                {report.fileSize && (
                                  <p className="text-xs text-muted-foreground">{report.fileSize}</p>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(report.generatedAt), 'MMM d, yyyy h:mm a')}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {report.generatedBy}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {report.format.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {report.status === 'completed' && (
                              <Badge variant="outline" className="text-success border-success/30 bg-success/10 gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Completed
                              </Badge>
                            )}
                            {report.status === 'generating' && (
                              <Badge variant="outline" className="text-warning border-warning/30 bg-warning/10 gap-1">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Generating
                              </Badge>
                            )}
                            {report.status === 'failed' && (
                              <Badge variant="outline" className="text-destructive border-destructive/30 bg-destructive/10 gap-1">
                                <XCircle className="h-3 w-3" />
                                Failed
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5"
                              onClick={() => handleDownload(report.id)}
                              disabled={report.status !== 'completed'}
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Generate Dialog */}
        <ReportGenerateDialog
          report={selectedReport}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onGenerate={handleGenerateSubmit}
        />
      </div>
    </AppLayout>
  );
}