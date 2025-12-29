import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { 
  ArrowLeft, 
  Loader2, 
  Send,
  User,
  CheckCircle2,
  UserPlus,
  Clock,
  AlertTriangle,
  FileText
} from "lucide-react";
import { 
  Exception, 
  ExceptionComment,
  ExceptionAuditLog,
  exceptionTypeLabels,
  exceptionSeverityLabels,
  exceptionStatusLabels,
  ExceptionSeverity,
  ExceptionStatus
} from "@/types/exception";
import { exceptionService } from "@/services/exception-service";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { mockUsersList } from "@/data/mock-users";

const severityConfig: Record<ExceptionSeverity, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/15 text-warning border-warning/30",
  high: "bg-destructive/15 text-destructive border-destructive/30",
  critical: "bg-destructive text-destructive-foreground",
};

const statusConfig: Record<ExceptionStatus, string> = {
  open: "bg-accent/15 text-accent border-accent/30",
  in_progress: "bg-warning/15 text-warning border-warning/30",
  resolved: "bg-success/15 text-success border-success/30",
  escalated: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function ExceptionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [exception, setException] = useState<Exception | null>(null);
  const [comments, setComments] = useState<ExceptionComment[]>([]);
  const [auditLog, setAuditLog] = useState<ExceptionAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [excData, commentsData, auditData] = await Promise.all([
        exceptionService.getExceptionById(id),
        exceptionService.getExceptionComments(id),
        exceptionService.getExceptionAuditLog(id),
      ]);
      setException(excData);
      setComments(commentsData);
      setAuditLog(auditData);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !exception || !user) return;
    setSubmitting(true);
    try {
      const comment = await exceptionService.addComment(
        exception.id,
        newComment,
        user.id,
        user.name
      );
      setComments([comment, ...comments]);
      setNewComment("");
      toast({ title: "Comment added" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async () => {
    if (!exception) return;
    setSubmitting(true);
    try {
      await exceptionService.resolveException(exception.id);
      toast({ title: "Exception resolved" });
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async (ownerId: string) => {
    if (!exception) return;
    const selectedUser = mockUsersList.find(u => u.id === ownerId);
    if (!selectedUser) return;
    
    await exceptionService.assignException(exception.id, ownerId, selectedUser.name);
    toast({ title: `Assigned to ${selectedUser.name}` });
    loadData();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  if (!exception) {
    return (
      <AppLayout>
        <div className="p-6">
          <Button variant="ghost" onClick={() => navigate("/exceptions")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="text-center py-12 text-muted-foreground">
            Exception not found.
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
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
              <Button onClick={handleResolve} disabled={submitting}>
                <CheckCircle2 className="h-4 w-4 mr-2" />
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
                        onClick={handleAddComment} 
                        disabled={!newComment.trim() || submitting}
                      >
                        {submitting ? (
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
                {comments.length === 0 ? (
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
                  <Select onValueChange={handleAssign}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select user..." />
                    </SelectTrigger>
                    <SelectContent>
                      {mockUsersList.map((u) => (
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
                {auditLog.length === 0 ? (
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
