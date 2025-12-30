import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApprovalRequest, approvalService, ApprovalHistoryItem } from "@/services/approval-service";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  FileText, 
  Calendar, 
  User,
  MessageSquare,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  LayoutList,
  History,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ApprovalSteps } from "./ApprovalSteps";
import { ApprovalTimeline } from "./ApprovalTimeline";

interface ApprovalDetailPanelProps {
  approval: ApprovalRequest | null;
  isLoading?: boolean;
  onApprove: (comments: string) => Promise<void>;
  onReject: (comments: string) => Promise<void>;
  onEscalate?: (comments: string) => Promise<void>;
  isProcessing?: boolean;
}

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground border-muted" },
  medium: { label: "Medium", className: "bg-primary/15 text-primary border-primary/30" },
  high: { label: "High", className: "bg-warning/15 text-warning border-warning/30" },
  critical: { label: "Critical", className: "bg-destructive/15 text-destructive border-destructive/30" },
};

export function ApprovalDetailPanel({
  approval,
  isLoading = false,
  onApprove,
  onReject,
  onEscalate,
  isProcessing = false,
}: ApprovalDetailPanelProps) {
  const [comment, setComment] = useState('');

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ['approval-history', approval?.id],
    queryFn: () => approvalService.getApprovalHistory(approval!.id),
    enabled: !!approval,
  });

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleApprove = async () => {
    await onApprove(comment);
    setComment('');
  };

  const handleReject = async () => {
    await onReject(comment);
    setComment('');
  };

  const handleEscalate = async () => {
    if (onEscalate) {
      await onEscalate(comment);
      setComment('');
    }
  };

  const handleAddComment = async () => {
    if (comment.trim() && approval) {
      await approvalService.addComment(approval.id, comment);
      setComment('');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!approval) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center h-full border-2 border-dashed rounded-lg">
        <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <p className="font-medium">Select an approval request</p>
        <p className="text-sm text-muted-foreground">
          Choose an item from the list to view details
        </p>
      </div>
    );
  }

  const priorityConf = priorityConfig[approval.priority];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{approval.id}</span>
              <Badge variant="outline" className={cn("text-xs", priorityConf.className)}>
                {priorityConf.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Exception: {approval.exceptionId}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">
              {formatCurrency(approval.amount, approval.currency)}
            </p>
            <p className="text-xs text-muted-foreground uppercase">{approval.currency}</p>
          </div>
        </div>

        {/* Description Box */}
        <div className="p-4 bg-muted/50 rounded-lg border">
          <p className="text-sm">{approval.description}</p>
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>{approval.exceptionType}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <LayoutList className="h-4 w-4" />
            <span>{approval.reconciliationType}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{approval.requestedBy}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(approval.requestedAt), 'MMM d, yyyy h:mm a')}</span>
          </div>
        </div>
      </div>

      {/* Tabbed Interface */}
      <Tabs defaultValue="steps" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="steps">Approval Steps</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
        </TabsList>

        {/* Approval Steps Tab */}
        <TabsContent value="steps" className="mt-6 space-y-4">
          <h3 className="text-sm font-medium">Multi-Level Approval Workflow</h3>
          <ApprovalSteps steps={approval.steps} currentStep={approval.currentStep} />
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-6">
          <ApprovalTimeline history={history || []} isLoading={historyLoading} />
        </TabsContent>

        {/* Actions Tab */}
        <TabsContent value="actions" className="mt-6 space-y-6">
          {/* Take Action Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Take Action</h3>
            
            {/* Add Comment */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Add Comment</label>
              <Textarea
                placeholder="Add a comment or note..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[80px] resize-none"
              />
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleAddComment}
                disabled={!comment.trim()}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Add Comment
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Actions</h3>
            <Button 
              className="w-full bg-success hover:bg-success/90 text-success-foreground"
              onClick={handleApprove}
              disabled={isProcessing}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Approve
            </Button>
            <Button 
              className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              onClick={handleReject}
              disabled={isProcessing}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
            <Button 
              variant="outline"
              className="w-full"
              onClick={handleEscalate}
              disabled={isProcessing || !onEscalate}
            >
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Escalate
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
