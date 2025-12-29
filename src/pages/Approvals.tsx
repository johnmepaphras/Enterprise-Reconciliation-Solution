import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApprovalsList } from "@/components/approvals/ApprovalsList";
import { ApprovalDetail } from "@/components/approvals/ApprovalDetail";
import { approvalService, ApprovalRequest } from "@/services/approval-service";
import { ShieldX, RefreshCw, Clock, CheckCircle2, XCircle, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";

export default function Approvals() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'escalated'>('all');

  const { 
    data: approvals, 
    isLoading: approvalsLoading,
    refetch: refetchApprovals,
  } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => approvalService.getPendingApprovals(),
  });

  const { 
    data: history, 
    isLoading: historyLoading,
  } = useQuery({
    queryKey: ['approval-history', selectedApproval?.id],
    queryFn: () => selectedApproval 
      ? approvalService.getApprovalHistory(selectedApproval.id) 
      : Promise.resolve([]),
    enabled: !!selectedApproval,
  });

  const handleApprove = async (comments: string) => {
    if (!selectedApproval) return;
    setIsProcessing(true);
    try {
      const result = await approvalService.approveRequest(selectedApproval.id, comments);
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approval-history', selectedApproval.id] });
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

  const handleComment = async (comment: string) => {
    if (!selectedApproval) return;
    setIsProcessing(true);
    try {
      await approvalService.addComment(selectedApproval.id, comment);
      toast.success('Comment added successfully');
      queryClient.invalidateQueries({ queryKey: ['approval-history', selectedApproval.id] });
    } catch (error) {
      toast.error('Failed to add comment');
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

  const filteredApprovals = approvals?.filter(a => {
    if (filter === 'pending') return a.status === 'pending';
    if (filter === 'escalated') return a.status === 'escalated';
    return true;
  }) || [];

  const pendingCount = approvals?.filter(a => a.status === 'pending').length || 0;
  const escalatedCount = approvals?.filter(a => a.status === 'escalated').length || 0;

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
            <p className="text-muted-foreground mt-1">
              Review and approve pending reconciliation actions.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => refetchApprovals()}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setFilter('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              filter === 'all' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            <span className="font-medium">All</span>
            <Badge variant="secondary" className="bg-background/20">
              {approvals?.length || 0}
            </Badge>
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              filter === 'pending' 
                ? 'bg-warning text-warning-foreground' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="font-medium">Pending</span>
            <Badge variant="secondary" className="bg-background/20">
              {pendingCount}
            </Badge>
          </button>
          <button
            onClick={() => setFilter('escalated')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              filter === 'escalated' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            <ArrowUpRight className="h-4 w-4" />
            <span className="font-medium">Escalated</span>
            <Badge variant="secondary" className="bg-background/20">
              {escalatedCount}
            </Badge>
          </button>
        </div>

        {/* Main content - Split view */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left panel - List */}
          <div className="lg:col-span-2">
            <ApprovalsList
              approvals={filteredApprovals}
              selectedId={selectedApproval?.id}
              onSelect={setSelectedApproval}
              isLoading={approvalsLoading}
            />
          </div>

          {/* Right panel - Detail */}
          <div className="lg:col-span-3">
            <ApprovalDetail
              approval={selectedApproval}
              history={history || []}
              isLoading={false}
              isHistoryLoading={historyLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              onEscalate={handleEscalate}
              onComment={handleComment}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
