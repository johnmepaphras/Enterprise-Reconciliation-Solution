import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApprovalListItem } from "@/components/approvals/ApprovalListItem";
import { ApprovalDetailPanel } from "@/components/approvals/ApprovalDetailPanel";
import { approvalService, ApprovalRequest } from "@/services/approval-service";
import { ShieldX, RefreshCw, Clock, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FilterTab = 'all' | 'pending' | 'escalated';

export default function Approvals() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('pending');

  const { 
    data: approvals, 
    isLoading: approvalsLoading,
    refetch,
  } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => approvalService.getAllApprovals(),
  });

  const handleApprove = async (comments: string) => {
    if (!selectedApproval) return;
    setIsProcessing(true);
    try {
      const result = await approvalService.approveRequest(selectedApproval.id, comments);
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (error) {
      toast.error('Failed to approve request');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (comments: string) => {
    if (!selectedApproval) return;
    setIsProcessing(true);
    try {
      const result = await approvalService.rejectRequest(selectedApproval.id, comments);
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEscalate = async (comments: string) => {
    if (!selectedApproval) return;
    setIsProcessing(true);
    try {
      const result = await approvalService.escalateRequest(selectedApproval.id, comments);
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (error) {
      toast.error('Failed to escalate request');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!permissions.canAccessApprovals) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
            <p className="text-muted-foreground mt-1">
              Review and approve pending reconciliation actions.
            </p>
          </div>

          <Alert variant="destructive" className="max-w-lg">
            <ShieldX className="h-4 w-4" />
            <AlertTitle>Access Restricted</AlertTitle>
            <AlertDescription>
              You don't have permission to access the Approvals module. 
              This feature is available to Admin and Manager roles only.
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  // Filter approvals based on active tab
  const filteredApprovals = approvals?.filter(a => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return a.status === 'pending';
    if (activeTab === 'escalated') return a.status === 'escalated';
    return true;
  }) || [];

  const allCount = approvals?.length || 0;
  const pendingCount = approvals?.filter(a => a.status === 'pending').length || 0;
  const escalatedCount = approvals?.filter(a => a.status === 'escalated').length || 0;

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)] animate-fade-up">
        {/* Page Header */}
        <div className="px-6 py-4 border-b bg-background">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Approvals</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Review and approve pending reconciliation actions.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={() => setActiveTab('all')}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'all'
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              All
              <Badge variant="secondary" className="ml-1">{allCount}</Badge>
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'pending'
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              <Clock className="h-4 w-4" />
              Pending
              <Badge 
                variant="secondary" 
                className={cn(
                  "ml-1",
                  activeTab === 'pending' && "bg-primary-foreground/20 text-primary-foreground"
                )}
              >
                {pendingCount}
              </Badge>
            </button>
            <button
              onClick={() => setActiveTab('escalated')}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'escalated'
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              <ArrowUpRight className="h-4 w-4" />
              Escalated
              <Badge variant="secondary" className="ml-1">{escalatedCount}</Badge>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - List */}
          <div className="w-[480px] border-r flex flex-col bg-muted/30 overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              {approvalsLoading ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-2 p-4 bg-card rounded-lg">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  ))}
                </div>
              ) : filteredApprovals.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                  <div className="rounded-full bg-muted p-3 mb-3">
                    <Clock className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-medium">No approvals found</p>
                  <p className="text-sm text-muted-foreground">
                    {activeTab === 'pending' 
                      ? "No pending approvals at this time" 
                      : activeTab === 'escalated'
                      ? "No escalated approvals"
                      : "No approvals available"}
                  </p>
                </div>
              ) : (
                <div className="p-3 space-y-3">
                  {filteredApprovals.map((approval) => (
                    <ApprovalListItem
                      key={approval.id}
                      approval={approval}
                      isSelected={selectedApproval?.id === approval.id}
                      onClick={() => setSelectedApproval(approval)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Detail */}
          <div className="flex-1 overflow-y-auto p-6 bg-background">
            <ApprovalDetailPanel
              approval={selectedApproval}
              isLoading={false}
              onApprove={handleApprove}
              onReject={handleReject}
              onEscalate={handleEscalate}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
