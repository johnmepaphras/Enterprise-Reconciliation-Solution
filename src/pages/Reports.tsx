import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportGenerateDialog } from "@/components/reports/ReportGenerateDialog";
import { reportService, ReportTemplate, ReportFormat, GeneratedReport } from "@/services/report-service";
import { toast } from "sonner";
import { 
  Download, 
  Clock,
  CalendarIcon,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Layers,
  Shield,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportTemplate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { 
    data: templates, 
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

  const filteredReports = generatedReports?.filter(r => 
    r.templateName.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const totalExceptions = metrics?.openExceptions || 0;

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Reporting & Insights</h1>
            <p className="text-muted-foreground mt-1">
              Monitor reconciliation health and generate enterprise reports.
            </p>
          </div>
        </div>

        {/* Filters Row */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase mb-1.5">Date Range</p>
                <Button variant="outline" className="gap-2 w-[160px] justify-start">
                  <CalendarIcon className="h-4 w-4" />
                  Last 30 Days
                </Button>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase mb-1.5">Entity</p>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="All Entities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Entities</SelectItem>
                    <SelectItem value="us">US Operations</SelectItem>
                    <SelectItem value="eu">EU Operations</SelectItem>
                    <SelectItem value="apac">APAC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase mb-1.5">Account Type</p>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="All Accounts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Accounts</SelectItem>
                    <SelectItem value="payroll">Payroll</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="treasury">Treasury</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="ml-auto flex items-end gap-3">
                <Button variant="outline" className="gap-2">
                  <Clock className="h-4 w-4" />
                  Schedule
                </Button>
                <Button className="gap-2">
                  <Download className="h-4 w-4" />
                  Export Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          {/* Match Rate */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Match Rate</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-3xl font-bold">{metrics?.matchRate || 0}%</p>
                    {metricsLoading ? (
                      <Skeleton className="h-4 w-12" />
                    ) : (
                      <span className={cn(
                        "text-sm flex items-center gap-0.5",
                        (metrics?.matchRateChange || 0) >= 0 ? "text-success" : "text-destructive"
                      )}>
                        {(metrics?.matchRateChange || 0) >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {Math.abs(metrics?.matchRateChange || 0)}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">vs. previous period</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Volume */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Volume</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-3xl font-bold">{metrics?.totalVolume || '0'}</p>
                    <span className="text-sm text-muted-foreground">— 0.0%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Transactions processed</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <Layers className="h-4 w-4 text-accent-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Open Exceptions */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Open Exceptions</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-3xl font-bold">{metrics?.openExceptions || 0}</p>
                    <span className="text-sm text-warning flex items-center gap-0.5">
                      <TrendingUp className="h-3 w-3" />
                      {metrics?.exceptionChange || 0}%
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-warning/10 flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SLA Adherence */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">SLA Adherence</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-3xl font-bold">{metrics?.slaAdherence || 0}%</p>
                    <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Target Met
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{metrics?.slaTarget || 99}% target</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-success/10 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-5">
          {/* Daily Reconciliation Volume */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Daily Reconciliation Volume</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Matched vs Unmatched transactions (Last 7 Days)
                  </p>
                </div>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics?.dailyVolume || []}>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                    />
                    <Bar 
                      dataKey="matched" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                      name="Auto-Matched"
                    />
                    <Bar 
                      dataKey="unmatched" 
                      fill="hsl(var(--warning))" 
                      radius={[4, 4, 0, 0]}
                      name="Unmatched"
                    />
                    <Legend 
                      wrapperStyle={{ paddingTop: '20px' }}
                      formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Exception Aging */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Exception Aging</CardTitle>
              <p className="text-xs text-muted-foreground">Breakdown by days outstanding</p>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics?.exceptionAging || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="count"
                      strokeWidth={0}
                    >
                      {(metrics?.exceptionAging || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-3xl font-bold">{totalExceptions}</p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                {(metrics?.exceptionAging || []).map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-3 w-3 rounded-sm" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.range}</span>
                    </div>
                    <span className="text-muted-foreground">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports Section */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Reports</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Generated reports and available downloads
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-[200px]"
                  />
                </div>
                <Button variant="ghost" size="icon">
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs uppercase">Report Name</TableHead>
                  <TableHead className="text-xs uppercase">Generated</TableHead>
                  <TableHead className="text-xs uppercase">Format</TableHead>
                  <TableHead className="text-xs uppercase">Status</TableHead>
                  <TableHead className="text-xs uppercase text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportsLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No reports found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{report.templateName}</p>
                            <p className="text-xs text-muted-foreground">
                              by {report.generatedBy}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(report.generatedAt), 'MMM d, yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="uppercase text-xs">
                          {report.format}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {report.status === 'completed' ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Completed
                          </Badge>
                        ) : report.status === 'generating' ? (
                          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
                            <Clock className="h-3 w-3 mr-1 animate-spin" />
                            Generating
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30">
                            Failed
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {report.status === 'completed' && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDownload(report.id)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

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
