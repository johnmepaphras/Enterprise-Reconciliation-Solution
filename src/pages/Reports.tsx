import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ReportCard, ReportCardSkeleton } from "@/components/reports/ReportCard";
import { ReportGenerateDialog } from "@/components/reports/ReportGenerateDialog";
import { GeneratedReportsList } from "@/components/reports/GeneratedReportsList";
import { reportService, ReportTemplate, ReportFormat, ReportCategory } from "@/services/report-service";
import { toast } from "sonner";
import { 
  BarChart3, 
  FileText, 
  AlertTriangle, 
  Shield, 
  TrendingUp,
  IndianRupee,
  Clock,
  Calendar,
  FileCheck,
} from "lucide-react";

const categoryConfig: Record<ReportCategory, { label: string; icon: React.ElementType }> = {
  reconciliation: { label: 'Reconciliation', icon: FileCheck },
  exception: { label: 'Exception', icon: AlertTriangle },
  compliance: { label: 'Compliance', icon: Shield },
  performance: { label: 'Performance', icon: TrendingUp },
  financial: { label: 'Financial', icon: IndianRupee },
};

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportTemplate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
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
  } = useQuery({
    queryKey: ['report-metrics'],
    queryFn: () => reportService.getReportMetrics(),
  });

  const handleGenerate = (report: ReportTemplate) => {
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

  const filteredTemplates = templates?.filter(t => 
    activeCategory === 'all' || t.category === activeCategory
  ) || [];

  const categories = Object.entries(categoryConfig);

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

        {/* Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{metrics?.totalReportsGenerated.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Generated</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-success/10 p-2">
                  <Calendar className="h-4 w-4 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{metrics?.reportsThisMonth}</p>
                  <p className="text-xs text-muted-foreground">This Month</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-warning/10 p-2">
                  <Clock className="h-4 w-4 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{metrics?.averageGenerationTime}</p>
                  <p className="text-xs text-muted-foreground">Avg. Time</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-accent/10 p-2">
                  <FileText className="h-4 w-4 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold truncate">{metrics?.mostPopularReport}</p>
                  <p className="text-xs text-muted-foreground">Most Popular</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-muted p-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{metrics?.scheduledReports}</p>
                  <p className="text-xs text-muted-foreground">Scheduled</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="templates" className="space-y-6">
          <TabsList>
            <TabsTrigger value="templates">Report Templates</TabsTrigger>
            <TabsTrigger value="generated">Generated Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="space-y-6">
            {/* Category filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                All Reports
                <Badge variant="secondary" className="ml-2 bg-background/20">
                  {templates?.length || 0}
                </Badge>
              </button>
              {categories.map(([key, config]) => {
                const Icon = config.icon;
                const count = templates?.filter(t => t.category === key).length || 0;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveCategory(key as ReportCategory)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeCategory === key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {config.label}
                    <Badge variant="secondary" className="bg-background/20">
                      {count}
                    </Badge>
                  </button>
                );
              })}
            </div>

            {/* Report templates grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templatesLoading ? (
                <>
                  <ReportCardSkeleton />
                  <ReportCardSkeleton />
                  <ReportCardSkeleton />
                  <ReportCardSkeleton />
                  <ReportCardSkeleton />
                  <ReportCardSkeleton />
                </>
              ) : (
                filteredTemplates.map(template => (
                  <ReportCard
                    key={template.id}
                    report={template}
                    onGenerate={handleGenerate}
                  />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="generated">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recently Generated Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <GeneratedReportsList
                  reports={generatedReports || []}
                  isLoading={reportsLoading}
                  onDownload={handleDownload}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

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
