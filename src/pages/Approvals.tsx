import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApprovalListItem } from "@/components/approvals/ApprovalListItem";
import { ApprovalDetailPanel } from "@/components/approvals/ApprovalDetailPanel";
import { approvalService, ApprovalRequest } from "@/services/approval-service";
import { ShieldX, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FilterType = 'pending' | 'high-value' | 'vendor-ops';

export default function Approvals() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<FilterType[]>(['pending']);

  const { 
    data: approvals, 
    isLoading: approvalsLoading,
  } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => approvalService.getPendingApprovals(),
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

  const toggleFilter = (filter: FilterType) => {
    setActiveFilters(prev => 
      prev.includes(filter) 
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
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
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        a.id.toLowerCase().includes(query) ||
        a.title.toLowerCase().includes(query) ||
        a.requestedBy.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }
    
    // Active filters
    if (activeFilters.includes('pending') && a.status !== 'pending') {
      return false;
    }
    if (activeFilters.includes('high-value') && a.amount < 50000) {
      return false;
    }
    
    return true;
  }) || [];

  const pendingCount = approvals?.filter(a => a.status === 'pending').length || 0;

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-4rem)] animate-fade-up">
        {/* Left Panel - List */}
        <div className="w-[420px] border-r flex flex-col bg-card">
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold">Approvals</h1>
                <p className="text-sm text-muted-foreground">
                  {pendingCount} Pending Review
                </p>
              </div>
              <Button variant="outline" size="sm">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Batch Action
              </Button>
            </div>

            {/* Search */}
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ID, initiator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => toggleFilter('pending')}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                  activeFilters.includes('pending')
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                Pending
                {activeFilters.includes('pending') && (
                  <X className="h-3 w-3" />
                )}
              </button>
              <button
                onClick={() => toggleFilter('high-value')}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                  activeFilters.includes('high-value')
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                High Value
                {activeFilters.includes('high-value') && (
                  <X className="h-3 w-3" />
                )}
              </button>
              <button
                onClick={() => toggleFilter('vendor-ops')}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                  activeFilters.includes('vendor-ops')
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                Vendor Ops
                {activeFilters.includes('vendor-ops') && (
                  <X className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {approvalsLoading ? (
              <div className="p-4 space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ))}
              </div>
            ) : filteredApprovals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <div className="rounded-full bg-muted p-3 mb-3">
                  <Search className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">No approvals found</p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="divide-y">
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
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </AppLayout>
  );
}
