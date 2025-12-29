import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dashboardService } from "@/services/dashboard-service";
import { 
  Layers,
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowRight,
  Info,
  SlidersHorizontal,
  Download,
  CalendarIcon,
  ChevronRight,
  Home,
  RefreshCw,
  Flag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type TimeRange = 'last24h' | 'thisWeek' | 'thisMonth';

export default function Dashboard() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('last24h');

  const { 
    data: stats, 
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['dashboard-stats', timeRange],
    queryFn: () => dashboardService.getStats(),
  });

  const { 
    data: recentActivity, 
    isLoading: activityLoading,
  } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: () => dashboardService.getRecentActivity(),
  });

  const { 
    data: trendData, 
    isLoading: trendLoading,
  } = useQuery({
    queryKey: ['trend-data'],
    queryFn: () => dashboardService.getTrendData(),
  });

  const { 
    data: exceptionQueue, 
    isLoading: queueLoading,
  } = useQuery({
    queryKey: ['exception-queue'],
    queryFn: () => dashboardService.getExceptionQueue(),
  });

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatCurrency = (num: number) => {
    const prefix = num >= 0 ? '+' : '';
    return `${prefix}$${Math.abs(num).toFixed(2)}`;
  };

  const timeRangeOptions = [
    { value: 'last24h', label: 'Last 24 Hours' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'thisMonth', label: 'This Month' },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Operations</span>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">Dashboard Overview</span>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Reconciliation Overview</h1>
            <p className="text-muted-foreground mt-1">
              Real-time financial health monitor and exception handling.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {timeRangeOptions.map((option) => (
              <Button
                key={option.value}
                variant={timeRange === option.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange(option.value as TimeRange)}
              >
                {option.label}
              </Button>
            ))}
            <Button variant="outline" size="icon">
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Error State */}
        {statsError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Failed to load dashboard data. Please try again.</span>
              <Button variant="outline" size="sm" onClick={() => refetchStats()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Total Reconciliations */}
          <Card>
            <CardContent className="p-4">
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Reconciliations</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <p className="text-3xl font-bold">{formatNumber(stats?.totalReconciliations || 0)}</p>
                      <span className="text-sm text-success flex items-center gap-0.5">
                        <TrendingUp className="h-3 w-3" />
                        {stats?.reconciliationChange || 0}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Volume vs previous period</p>
                  </div>
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Layers className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Match Rate */}
          <Card>
            <CardContent className="p-4">
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-2 w-full" />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Match Rate</p>
                    <p className="text-2xl font-bold">{stats?.matchRate || 0}%</p>
                  </div>
                  <Progress value={stats?.matchRate || 0} className="h-2 mt-3" />
                  <div className="flex items-center justify-between mt-3 text-sm">
                    <span className="text-muted-foreground">
                      {formatNumber(stats?.matchedRecords || 0)}
                      <span className="text-xs ml-1">Matched</span>
                    </span>
                    <span className="text-primary">
                      {formatNumber(stats?.unmatchedRecords || 0)}
                      <span className="text-xs ml-1">Unmatched</span>
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Exceptions by Severity */}
          <Card>
            <CardContent className="p-4">
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-1.5 mb-3">
                    <p className="text-sm text-muted-foreground">Exceptions by Severity</p>
                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-destructive/5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-destructive" />
                        <span className="text-sm text-destructive">Critical</span>
                      </div>
                      <span className="font-semibold">{stats?.criticalExceptions || 0}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-warning/5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-warning" />
                        <span className="text-sm text-warning">High Priority</span>
                      </div>
                      <span className="font-semibold">{stats?.highExceptions || 0}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Approvals */}
          <Card>
            <CardContent className="p-4">
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-16" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Pending Approvals</p>
                    <Badge className="bg-destructive/10 text-destructive border-destructive/30 text-xs">
                      Action Required
                    </Badge>
                  </div>
                  <p className="text-4xl font-bold">{stats?.pendingApprovals || 0}</p>
                  <Button 
                    className="w-full mt-3 gap-2" 
                    size="sm"
                    onClick={() => navigate('/approvals')}
                  >
                    Review Queue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Volume Trend */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Volume Trend</CardTitle>
                <Button variant="link" size="sm" className="text-primary h-auto p-0">
                  View Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {trendLoading ? (
                <Skeleton className="h-[250px] w-full" />
              ) : (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData || []}>
                      <defs>
                        <linearGradient id="matchedGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="date" 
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
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="matched" 
                        stroke="hsl(var(--primary))" 
                        fill="url(#matchedGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-1 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {(recentActivity || []).slice(0, 3).map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
                        activity.status === 'completed' && "bg-primary/10",
                        activity.status === 'in_progress' && "bg-warning/10",
                        activity.status === 'pending' && "bg-muted",
                        activity.status === 'failed' && "bg-destructive/10",
                      )}>
                        {activity.status === 'completed' && <RefreshCw className="h-4 w-4 text-primary" />}
                        {activity.status === 'in_progress' && <Clock className="h-4 w-4 text-warning" />}
                        {activity.status === 'pending' && <Flag className="h-4 w-4 text-warning" />}
                        {activity.status === 'failed' && <AlertCircle className="h-4 w-4 text-destructive" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{activity.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Exceptions Queue */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-base">Exceptions Queue</CardTitle>
                <Badge className="bg-destructive/10 text-destructive border-destructive/30">
                  {stats?.criticalExceptions || 0} Critical
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filter
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs uppercase">Transaction ID</TableHead>
                  <TableHead className="text-xs uppercase">Source</TableHead>
                  <TableHead className="text-xs uppercase">Timestamp</TableHead>
                  <TableHead className="text-xs uppercase text-right">Variance</TableHead>
                  <TableHead className="text-xs uppercase">Status</TableHead>
                  <TableHead className="text-xs uppercase text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queueLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-14 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  (exceptionQueue || []).map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm">{item.transactionId}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded bg-muted flex items-center justify-center text-xs font-medium">
                            {item.source.substring(0, 2).toUpperCase()}
                          </div>
                          <span className="text-sm">{item.source}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{item.timestamp}</TableCell>
                      <TableCell className={cn(
                        "text-right font-mono text-sm",
                        item.variance < 0 ? "text-destructive" : "text-success"
                      )}>
                        {formatCurrency(item.variance)}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs",
                            item.status === 'critical' && "bg-destructive/10 text-destructive border-destructive/30",
                            item.status === 'high' && "bg-warning/10 text-warning border-warning/30",
                            item.status === 'pending' && "bg-primary/10 text-primary border-primary/30",
                            item.status === 'resolved' && "bg-success/10 text-success border-success/30",
                          )}
                        >
                          • {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-primary h-auto p-0"
                          onClick={() => navigate(`/exceptions/${item.id}`)}
                        >
                          Resolve
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
