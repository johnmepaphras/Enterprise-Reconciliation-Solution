import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ApprovalActionsProps {
  approvalId: string;
  onApprove: (comments: string) => Promise<void>;
  onReject: (comments: string) => Promise<void>;
  onEscalate: (comments: string) => Promise<void>;
  onComment: (comment: string) => Promise<void>;
  isProcessing?: boolean;
}

type ActionType = 'approve' | 'reject' | 'escalate' | null;

export function ApprovalActions({
  approvalId,
  onApprove,
  onReject,
  onEscalate,
  onComment,
  isProcessing = false,
}: ApprovalActionsProps) {
  const [comment, setComment] = useState('');
  const [dialogAction, setDialogAction] = useState<ActionType>(null);
  const [dialogComment, setDialogComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAction = async () => {
    if (!dialogAction) return;
    
    setIsSubmitting(true);
    try {
      switch (dialogAction) {
        case 'approve':
          await onApprove(dialogComment);
          break;
        case 'reject':
          await onReject(dialogComment);
          break;
        case 'escalate':
          await onEscalate(dialogComment);
          break;
      }
      setDialogAction(null);
      setDialogComment('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;
    setIsSubmitting(true);
    try {
      await onComment(comment);
      setComment('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const dialogConfig = {
    approve: {
      title: 'Approve Request',
      description: 'Are you sure you want to approve this request? This action will move the approval to the next step.',
      buttonLabel: 'Approve',
      buttonClass: 'bg-success hover:bg-success/90',
      requireComment: false,
    },
    reject: {
      title: 'Reject Request',
      description: 'Please provide a reason for rejecting this request.',
      buttonLabel: 'Reject',
      buttonClass: 'bg-destructive hover:bg-destructive/90',
      requireComment: true,
    },
    escalate: {
      title: 'Escalate Request',
      description: 'This will escalate the request to a higher authority for review.',
      buttonLabel: 'Escalate',
      buttonClass: 'bg-warning hover:bg-warning/90 text-warning-foreground',
      requireComment: true,
    },
  };

  return (
    <div className="space-y-4">
      {/* Quick comment */}
      <div className="space-y-2">
        <Label htmlFor="comment" className="text-sm font-medium">Add Comment</Label>
        <Textarea
          id="comment"
          placeholder="Add a comment or note..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="min-h-[80px] resize-none"
        />
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full"
          onClick={handleAddComment}
          disabled={!comment.trim() || isProcessing || isSubmitting}
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          Add Comment
        </Button>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 pt-4 border-t">
        <Label className="text-sm font-medium">Actions</Label>
        <div className="grid grid-cols-1 gap-2">
          <Button 
            className="bg-success hover:bg-success/90 text-success-foreground"
            onClick={() => setDialogAction('approve')}
            disabled={isProcessing}
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Approve
          </Button>
          <Button 
            variant="destructive"
            onClick={() => setDialogAction('reject')}
            disabled={isProcessing}
          >
            <XCircle className="h-4 w-4 mr-2" />
            Reject
          </Button>
          <Button 
            variant="outline"
            className="border-warning/50 text-warning hover:bg-warning/10"
            onClick={() => setDialogAction('escalate')}
            disabled={isProcessing}
          >
            <ArrowUpRight className="h-4 w-4 mr-2" />
            Escalate
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={dialogAction !== null} onOpenChange={() => setDialogAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogAction && dialogConfig[dialogAction].title}
            </DialogTitle>
            <DialogDescription>
              {dialogAction && dialogConfig[dialogAction].description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="dialog-comment" className="text-sm font-medium">
              {dialogAction && dialogConfig[dialogAction].requireComment 
                ? 'Reason (required)' 
                : 'Comments (optional)'}
            </Label>
            <Textarea
              id="dialog-comment"
              placeholder="Enter your comments..."
              value={dialogComment}
              onChange={(e) => setDialogComment(e.target.value)}
              className="mt-2 min-h-[100px]"
            />
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDialogAction(null)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              disabled={
                isSubmitting || 
                (dialogAction && dialogConfig[dialogAction].requireComment && !dialogComment.trim())
              }
              className={cn(dialogAction && dialogConfig[dialogAction].buttonClass)}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {dialogAction && dialogConfig[dialogAction].buttonLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
