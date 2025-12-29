import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ApprovalRequest, ApprovalHistoryItem } from "@/services/approval-service";
import { ApprovalSteps } from "./ApprovalSteps";
import { ApprovalTimeline } from "./ApprovalTimeline";
import { ApprovalActions } from "./ApprovalActions";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  FileText, 
  Calendar, 
  User,
  Building2,
  IndianRupee,
  AlertTriangle,
} from "lucide-react";

interface ApprovalDetailProps {
  approval: ApprovalRequest | null;
  history: ApprovalHistoryItem[];
  isLoading?: boolean;
  isHistoryLoading?: boolean;
  onApprove: (comments: string) => Promise<void>;
  onReject: (comments: string) => Promise<void>;
  onEscalate: (comments: string) => Promise<void>;
  onComment: (comment: string) => Promise<void>;
  isProcessing?: boolean;
}

const priorityConfig = {
  critical: { label: 'Critical', className: 'bg-destructive/10 text-destructive border-destructive/30' },
  high: { label: 'High', className: 'bg-warning/10 text-warning border-warning/30' },
  medium: { label: 'Medium', className: 'bg-accent/10 text-accent-foreground border-accent/30' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground border-muted' },
};

export function ApprovalDetail({
  approval,
  history,
  isLoading = false,
  isHistoryLoading = false,
  onApprove,
  onReject,
  onEscalate,
  onComment,
  isProcessing = false,
}: ApprovalDetailProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-36" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!approval) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="font-medium">Select an approval request</p>
          <p className="text-sm text-muted-foreground">
            Choose an item from the list to view details
          </p>
        </CardContent>
      </Card>
    );
  }

  const priority = priorityConfig[approval.priority];

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{approval.id}</CardTitle>
                <Badge variant="outline" className={priority.className}>
                  {priority.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Exception: {approval.exceptionId}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{formatCurrency(approval.amount)}</p>
              <p className="text-xs text-muted-foreground">{approval.currency}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Description */}
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm">{approval.description}</p>
          </div>

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              <span>{approval.exceptionType}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" />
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
        </CardContent>
      </Card>

      {/* Tabs for Steps, History, Actions */}
      <Tabs defaultValue="steps" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="steps">Approval Steps</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
        </TabsList>
        
        <TabsContent value="steps" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Multi-Level Approval Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalSteps 
                steps={approval.steps} 
                currentStep={approval.currentStep} 
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Approval History</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalTimeline 
                history={history} 
                isLoading={isHistoryLoading} 
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="actions" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Take Action</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalActions
                approvalId={approval.id}
                onApprove={onApprove}
                onReject={onReject}
                onEscalate={onEscalate}
                onComment={onComment}
                isProcessing={isProcessing}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
