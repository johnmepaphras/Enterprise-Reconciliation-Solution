import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { 
  ArrowLeft, 
  Loader2, 
  Send,
  User,
  CheckCircle2,
  UserPlus,
  Clock,
  AlertTriangle,
  FileText,
  FileQuestion,
} from "lucide-react";
import { 
  exceptionTypeLabels,
  exceptionSeverityLabels,
  exceptionStatusLabels,
  ExceptionSeverity,
  ExceptionStatus
} from "@/types/exception";
import { exceptionService } from "@/services/exception-service";
import { userService } from "@/services/user-service";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { format } from "date-fns";

const severityConfig: Record<ExceptionSeverity, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/15 text-warning border-warning/30",
  high: "bg-destructive/15 text-destructive border-destructive/30",
  critical: "bg-destructive text-destructive-foreground",
};

const statusConfig: Record<ExceptionStatus, string> = {
  new: "bg-accent/15 text-accent-foreground border-accent/30",
  assigned: "bg-muted text-muted-foreground border-border",
  in_progress: "bg-warning/15 text-warning border-warning/30",
  resolved: "bg-success/15 text-success border-success/30",
  approved: "bg-success/15 text-success border-success/30",
  closed: "bg-muted text-muted-foreground border-border",
};

export default function ExceptionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");

  const { data: exception, isLoading: exceptionLoading, isError, error, refetch } = useQuery({
    queryKey: ['exception', id],
    queryFn: () => exceptionService.getExceptionById(id!),
    enabled: !!id,
  });

  const { data: comments } = useQuery({
    queryKey: ['exception-comments', id],
    queryFn: () => exceptionService.getExceptionComments(id!),
    enabled: !!id,
  });

  const { data: auditLog } = useQuery({
    queryKey: ['exception-audit', id],
    queryFn: () => exceptionService.getExceptionAuditLog(id!),
    enabled: !!id,
  });

  const { data: users } = useQuery({
    queryKey: ['analysts'],
    queryFn: () => userService.getAnalysts(),
  });

  const addCommentMutation = useMutation({
    mutationFn: (content: string) => 
      exceptionService.addComment(id!, content, user!.id, user!.name),
    onSuccess: () => {
      toast.success("Comment added");
      setNewComment("");
      queryClient.invalidateQueries({ queryKey: ['exception-comments', id] });
    },
    onError: () => {
      toast.error("Failed to add comment");
    },
  });

  const resolveMutation = useMutation({
    mutationFn: () => exceptionService.resolveException(id!),
    onSuccess: () => {
      toast.success("Exception resolved");
      queryClient.invalidateQueries({ queryKey: ['exception', id] });
      queryClient.invalidateQueries({ queryKey: ['exception-audit', id] });
    },
    onError: () => {
      toast.error("Failed to resolve exception");
    },
  });

  const assignMutation = useMutation({
    mutationFn: (ownerId: string) => {
      const selectedUser = users?.find(u => u.id === ownerId);
      return exceptionService.assignException(id!, ownerId, selectedUser?.name || "");
    },
    onSuccess: (_, ownerId) => {
      const selectedUser = users?.find(u => u.id === ownerId);
      toast.success(`Assigned to ${selectedUser?.name}`);
      queryClient.invalidateQueries({ queryKey: ['exception', id] });
      queryClient.invalidateQueries({ queryKey: ['exception-audit', id] });
    },
    onError: () => {
      toast.error("Failed to assign exception");
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
  };

  if (exceptionLoading) {
    return (
      <AppLayout>
        <div className="p-6">
          <LoadingState size="lg" text="Loading exception details..." />
        </div>
      </AppLayout>
    );
  }

  if (isError) {
    return (
      <AppLayout>
        <div className="p-6">
          <Button variant="ghost" onClick={() => navigate("/exceptions")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <ErrorState 
            variant="fullpage"
            title="Failed to load exception"
            message={error instanceof Error ? error.message : 'An unexpected error occurred'}
            onRetry={() => refetch()}
          />
        </div>
      </AppLayout>
    );
  }

  if (!exception) {
    return (
      <AppLayout>
        <div className="p-6">
          <Button variant="ghost" onClick={() => navigate("/exceptions")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <EmptyState
            icon={FileQuestion}
            title="Exception not found"
            description="The exception you're looking for doesn't exist or has been resolved."
            action={{
              label: "View All Exceptions",
              onClick: () => navigate("/exceptions"),
            }}
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" onClick={() => navigate("/exceptions")} className="-ml-2 mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Exceptions
            </Button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight font-mono">{exception.reference}</h1>
              <Badge variant="outline" className={severityConfig[exception.severity]}>
                {exceptionSeverityLabels[exception.severity]}
              </Badge>
              <Badge variant="outline" className={statusConfig[exception.status]}>
                {exceptionStatusLabels[exception.status]}
              </Badge>
            </div>
            <p className="text-muted-foreground">{exception.reconciliationName}</p>
          </div>
          <div className="flex items-center gap-2">
            {exception.status !== "resolved" && (
              <Button 
                onClick={() => resolveMutation.mutate()} 
                disabled={resolveMutation.isPending}
              >
                {resolveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                Resolve
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Exception Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <p className="text-sm">{exception.description}</p>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-medium">{exceptionTypeLabels[exception.type]}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Source</p>
                    <p className="font-medium">{exception.source}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Amount</p>
                    <p className="font-medium text-lg">{formatCurrency(exception.amount)}</p>
                  </div>
                  {exception.varianceAmount && (
                    <div>
                      <p className="text-sm text-muted-foreground">Variance</p>
                      <p className="font-medium text-destructive">{formatCurrency(exception.varianceAmount)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Comments Thread */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Comments & Discussion</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Comment */}
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {user?.name?.split(" ").map(n => n[0]).join("") || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <div className="flex justify-end">
                      <Button 
                        size="sm" 
                        onClick={() => addCommentMutation.mutate(newComment)} 
                        disabled={!newComment.trim() || addCommentMutation.isPending}
                      >
                        {addCommentMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4 mr-2" />
                        )}
                        Send
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Comments List */}
                {!comments || comments.length === 0 ? (
                  <p className="text-center py-6 text-muted-foreground">No comments yet.</p>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={`text-xs ${comment.isSystemGenerated ? "bg-muted" : "bg-secondary"}`}>
                            {comment.isSystemGenerated ? "SYS" : comment.userName.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{comment.userName}</span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(comment.createdAt), "MMM d, HH:mm")}
                            </span>
                            {comment.isSystemGenerated && (
                              <Badge variant="outline" className="text-xs">System</Badge>
                            )}
                          </div>
                          <p className="text-sm mt-1">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Assignment */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Assignment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Current Owner</p>
                  {exception.owner ? (
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {exception.owner.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{exception.owner}</span>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Unassigned</p>
                  )}
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Reassign To</p>
                  <Select 
                    onValueChange={(value) => assignMutation.mutate(value)}
                    disabled={assignMutation.isPending}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select user..." />
                    </SelectTrigger>
                    <SelectContent>
                      {users?.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} ({u.role})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="text-sm font-medium">
                      {format(new Date(exception.createdAt), "MMM d, yyyy HH:mm")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Updated</p>
                    <p className="text-sm font-medium">
                      {format(new Date(exception.updatedAt), "MMM d, yyyy HH:mm")}
                    </p>
                  </div>
                  {exception.dueDate && (
                    <div>
                      <p className="text-sm text-muted-foreground">Due Date</p>
                      <p className="text-sm font-medium">
                        {format(new Date(exception.dueDate), "MMM d, yyyy")}
                      </p>
                    </div>
                  )}
                  {exception.resolvedAt && (
                    <div>
                      <p className="text-sm text-muted-foreground">Resolved</p>
                      <p className="text-sm font-medium text-success">
                        {format(new Date(exception.resolvedAt), "MMM d, yyyy HH:mm")}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Audit Log */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Audit Trail
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!auditLog || auditLog.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No audit entries.</p>
                ) : (
                  <div className="space-y-3">
                    {auditLog.map((log) => (
                      <div key={log.id} className="text-sm">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{log.action}</Badge>
                          <span className="text-muted-foreground">
                            {format(new Date(log.timestamp), "MMM d, HH:mm")}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-1">{log.details}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
