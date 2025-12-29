import { useState } from "react";
import { format } from "date-fns";
import {
  X,
  Check,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  FilePlus,
  Lock,
  Send,
  MoreHorizontal,
  Paperclip,
  ExternalLink,
  ArrowUpRight,
  Settings,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Exception,
  ExceptionComment,
  ExceptionAuditLog,
  ExceptionStatus,
  exceptionSeverityLabels,
  exceptionStatusLabels,
} from "@/types/exception";

interface ExceptionDetailPanelProps {
  exception: Exception;
  comments: ExceptionComment[];
  auditLogs: ExceptionAuditLog[];
  onClose: () => void;
  onResolve: () => void;
  onEscalate: () => void;
  onAssign: () => void;
  onAddComment: (content: string) => void;
}

const statusSteps: ExceptionStatus[] = ["new", "assigned", "in_progress", "resolved", "approved", "closed"];

const severityConfig = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/20 text-warning",
  high: "bg-destructive/20 text-destructive",
  critical: "bg-destructive text-destructive-foreground",
};

export function ExceptionDetailPanel({
  exception,
  comments,
  auditLogs,
  onClose,
  onResolve,
  onEscalate,
  onAssign,
  onAddComment,
}: ExceptionDetailPanelProps) {
  const [newComment, setNewComment] = useState("");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handlePostComment = () => {
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment("");
    }
  };

  const currentStepIndex = statusSteps.indexOf(exception.status);

  const getSlaColor = () => {
    switch (exception.slaStatus) {
      case "breached":
        return "text-destructive bg-destructive/10";
      case "at_risk":
        return "text-warning bg-warning/10";
      case "met":
      case "on_track":
        return "text-success bg-success/10";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  const formatSlaTime = () => {
    if (exception.slaRemainingHours === undefined) return "Met SLA";
    const hours = Math.floor(exception.slaRemainingHours);
    const mins = Math.round((exception.slaRemainingHours - hours) * 60);
    return `${hours}h ${mins}m remaining`;
  };

  return (
    <div className="w-[480px] border-l bg-card flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{exception.id}</h2>
            <Badge variant="outline" className={severityConfig[exception.severity]}>
              {exceptionSeverityLabels[exception.severity].toUpperCase()}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            ID: uuid-492a-b2 • Source: {exception.source.split(" ")[0]}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Status Stepper */}
          <div className="flex items-center justify-between">
            {statusSteps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div className="flex items-center w-full">
                    {index > 0 && (
                      <div
                        className={`h-0.5 flex-1 ${
                          isCompleted ? "bg-primary" : "bg-border"
                        }`}
                      />
                    )}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                        isCompleted
                          ? "bg-primary text-primary-foreground"
                          : isCurrent
                          ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < statusSteps.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 ${
                          isCompleted ? "bg-primary" : "bg-border"
                        }`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 capitalize">
                    {exceptionStatusLabels[step]}
                  </span>
                </div>
              );
            })}
          </div>

          {/* SLA Warning */}
          {exception.slaStatus !== "met" && exception.slaStatus !== "on_track" && (
            <div className={`p-3 rounded-lg flex items-center justify-between ${getSlaColor()}`}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <div>
                  <p className="text-sm font-medium">SLA WARNING</p>
                  <p className="text-xs opacity-80">
                    Breach in {formatSlaTime()}
                  </p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p>Owner: <span className="font-medium">{exception.owner || "Unassigned"}</span></p>
                {exception.ownerRule && (
                  <p className="opacity-80">via Rule: {exception.ownerRule}</p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              onClick={onResolve}
              className="flex-1 gap-2"
              disabled={exception.status === "resolved" || exception.status === "approved" || exception.status === "closed"}
            >
              <CheckCircle2 className="h-4 w-4" />
              Resolve
            </Button>
            {exception.owner ? (
              <Button variant="outline" onClick={onEscalate} className="flex-1 gap-2">
                <ArrowUpRight className="h-4 w-4" />
                Escalate
              </Button>
            ) : (
              <Button variant="outline" onClick={onAssign} className="flex-1 gap-2">
                <User className="h-4 w-4" />
                Assign
              </Button>
            )}
            <Button variant="outline" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>

          {/* Break Context */}
          <div className="rounded-lg border bg-secondary/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">BREAK CONTEXT</h3>
              <Button variant="link" size="sm" className="text-primary h-auto p-0">
                View Source Data
              </Button>
            </div>
            {exception.breakContext ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Entity</p>
                    <p className="font-medium">{exception.breakContext.entity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Instrument</p>
                    <p className="font-medium">{exception.breakContext.instrument}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">DISCREPANCY</span>
                  <span className={`text-lg font-bold ${exception.breakContext.discrepancy < 0 ? "text-destructive" : "text-success"}`}>
                    {formatCurrency(exception.breakContext.discrepancy)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 p-3 rounded bg-muted/50">
                  <div>
                    <p className="text-muted-foreground text-xs">Ledger Value</p>
                    <p className="font-medium">{formatCurrency(exception.breakContext.ledgerValue)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Bank Value</p>
                    <p className="font-medium">{formatCurrency(exception.breakContext.bankValue)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Entity</p>
                  <p className="font-medium">—</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Amount</p>
                  <p className="font-medium">{formatCurrency(exception.amount)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Attachments */}
          {exception.attachments && exception.attachments.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  ATTACHMENTS
                  <Badge variant="secondary" className="text-xs">
                    {exception.attachments.length}
                  </Badge>
                </h3>
                <Button variant="link" size="sm" className="text-primary h-auto p-0">
                  + Add
                </Button>
              </div>
              <div className="space-y-2">
                {exception.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-3 p-2 rounded-lg border bg-muted/30 hover:bg-muted/50 cursor-pointer"
                  >
                    <div className={`p-2 rounded ${att.type === "pdf" ? "bg-destructive/10" : "bg-success/10"}`}>
                      <FileText className={`h-4 w-4 ${att.type === "pdf" ? "text-destructive" : "text-success"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{att.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {att.size} • Added {format(new Date(att.addedAt), "h'h' 'ago'")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit Trail */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Lock className="h-4 w-4" />
                AUDIT TRAIL
              </h3>
              <Button variant="link" size="sm" className="text-muted-foreground h-auto p-0">
                View All History
              </Button>
            </div>
            <div className="space-y-3">
              {auditLogs.slice(0, 3).map((log, index) => (
                <div key={log.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        index === 0 ? "bg-primary" : log.userType === "system" ? "bg-destructive" : "bg-muted-foreground"
                      }`}
                    />
                    {index < auditLogs.length - 1 && (
                      <div className="w-0.5 h-full bg-border mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{log.action}</p>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(log.timestamp), "MMM d, HH:mm")} UTC
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {log.fromStatus && log.toStatus
                        ? `Changed from ${log.fromStatus} to ${log.toStatus}`
                        : log.details}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      {log.userType === "system" || log.userType === "rule_engine" ? (
                        <Settings className="h-3 w-3" />
                      ) : (
                        <Avatar className="h-4 w-4">
                          <AvatarFallback className="text-[8px]">
                            {log.userName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <span>{log.userName}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">COMMENTS</h3>
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {comment.userInitials || comment.userName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{comment.userName}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(comment.createdAt), "h:mm a")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Comment Input */}
            <div className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                  ME
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Input
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePostComment()}
                />
                <div className="flex items-center justify-end gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Button size="sm" onClick={handlePostComment} disabled={!newComment.trim()}>
                    Post
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
