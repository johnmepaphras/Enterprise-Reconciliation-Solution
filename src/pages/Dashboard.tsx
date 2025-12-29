import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/StatCard";
import { ExceptionsBySeverity } from "@/components/dashboard/ExceptionsBySeverity";
import { MatchedVsUnmatched } from "@/components/dashboard/MatchedVsUnmatched";
import { PendingApprovals } from "@/components/dashboard/PendingApprovals";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { ReconciliationTrend } from "@/components/dashboard/ReconciliationTrend";
import { dashboardService } from "@/services/dashboard-service";
import { useQuery } from "@tanstack/react-query";
import { 
  FileCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();

  const { 
    data: stats, 
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['dashboard-stats'],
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
    data: pendingApprovals, 
    isLoading: approvalsLoading,
  } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: () => dashboardService.getPendingApprovals(),
  });

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your reconciliation activity.
          </p>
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
          {statsLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : stats ? (
            <>
              <StatCard
                title="Total Reconciliations"
                value={formatNumber(stats.totalReconciliations)}
                subtitle="This period"
                icon={FileCheck}
                trend={{ value: 12, isPositive: true }}
                link="/reconciliations"
              />
              <StatCard
                title="Match Rate"
                value={`${stats.matchRate}%`}
                subtitle="Auto-matched records"
                icon={TrendingUp}
                trend={{ value: 2.5, isPositive: true }}
                variant="success"
              />
              <StatCard
                title="Open Exceptions"
                value={formatNumber(stats.openExceptions)}
                subtitle="Requires attention"
                icon={AlertTriangle}
                variant={stats.criticalExceptions > 0 ? 'danger' : 'warning'}
                link="/exceptions"
              />
              <StatCard
                title="Pending Approvals"
                value={formatNumber(stats.pendingApprovals)}
                subtitle="Awaiting review"
                icon={Clock}
                variant="muted"
                link="/approvals"
              />
            </>
          ) : null}
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MatchedVsUnmatched
            matched={stats?.matchedRecords || 0}
            unmatched={stats?.unmatchedRecords || 0}
            isLoading={statsLoading}
          />
          <ExceptionsBySeverity
            critical={stats?.criticalExceptions || 0}
            high={stats?.highExceptions || 0}
            medium={stats?.mediumExceptions || 0}
            low={stats?.lowExceptions || 0}
            isLoading={statsLoading}
          />
          <PendingApprovals
            approvals={pendingApprovals || []}
            isLoading={approvalsLoading}
          />
        </div>

        {/* Trend Chart */}
        <ReconciliationTrend
          data={trendData || []}
          isLoading={trendLoading}
        />

        {/* Recent Activity */}
        <div className="grid gap-4 lg:grid-cols-2">
          <RecentActivity
            activities={recentActivity || []}
            isLoading={activityLoading}
          />
          
          {/* Quick Stats Summary */}
          <div className="grid gap-4 grid-cols-2">
            <StatCard
              title="Critical Exceptions"
              value={stats?.criticalExceptions || 0}
              icon={AlertCircle}
              variant="danger"
              link="/exceptions?severity=critical"
              isLoading={statsLoading}
            />
            <StatCard
              title="High Priority"
              value={stats?.highExceptions || 0}
              icon={AlertTriangle}
              variant="warning"
              link="/exceptions?severity=high"
              isLoading={statsLoading}
            />
            <StatCard
              title="Resolved Today"
              value="23"
              icon={CheckCircle2}
              variant="success"
              link="/exceptions?status=resolved"
              isLoading={statsLoading}
            />
            <StatCard
              title="SLA Breaching"
              value="4"
              subtitle="Within 4 hours"
              icon={Clock}
              variant="warning"
              link="/exceptions?sla=breaching"
              isLoading={statsLoading}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
