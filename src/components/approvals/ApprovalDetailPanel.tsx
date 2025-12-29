import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApprovalRequest } from "@/services/approval-service";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  FileText, 
  Calendar, 
  Hash,
  Info,
  ExternalLink,
  Lock,
  X,
  Check,
  FileSpreadsheet,
  File,
} from "lucide-react";
import { useState } from "react";

interface ApprovalDetailPanelProps {
  approval: ApprovalRequest | null;
  isLoading?: boolean;
  onApprove: (comments: string) => Promise<void>;
  onReject: (comments: string) => Promise<void>;
  isProcessing?: boolean;
}

const documentTypeIcons: Record<string, React.ReactNode> = {
  pdf: <File className="h-5 w-5 text-destructive" />,
  xlsx: <FileSpreadsheet className="h-5 w-5 text-primary" />,
  doc: <FileText className="h-5 w-5 text-primary" />,
  csv: <FileSpreadsheet className="h-5 w-5 text-success" />,
};

export function ApprovalDetailPanel({
  approval,
  isLoading = false,
  onApprove,
  onReject,
  isProcessing = false,
}: ApprovalDetailPanelProps) {
  const [remarks, setRemarks] = useState('');

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleApprove = async () => {
    await onApprove(remarks);
    setRemarks('');
  };

  const handleReject = async () => {
    await onReject(remarks);
    setRemarks('');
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
      <Card className="border-dashed h-full">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center h-full">
          <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="font-medium">Select an approval request</p>
          <p className="text-sm text-muted-foreground">
            Choose an item from the list to view details
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-bold">{approval.title}</h2>
          <Badge 
            className="bg-primary/20 text-primary border-primary/30 shrink-0"
          >
            LEVEL {approval.approvalLevel} PENDING
          </Badge>
        </div>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            Created {format(new Date(approval.requestedAt), 'MMM d, yyyy')}
          </span>
          <span className="flex items-center gap-1.5">
            <Hash className="h-4 w-4" />
            ID: {approval.id}
          </span>
        </div>
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">Total Reconciliation Value</p>
          <p className="text-4xl font-bold tracking-tight">
            {formatCurrency(approval.amount, approval.currency)}
          </p>
        </div>
      </div>

      {/* Review Required Box */}
      {approval.reviewReason && (
        <div className="flex gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm">Review Required</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {approval.reviewReason}
            </p>
          </div>
        </div>
      )}

      {/* Matched Transactions */}
      {approval.matchedTransactions && approval.matchedTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Matched Transactions (Sample)</CardTitle>
              <Button variant="link" size="sm" className="text-primary h-auto p-0">
                View All Source Data
                <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">REF ID</TableHead>
                  <TableHead className="text-xs">CATEGORY</TableHead>
                  <TableHead className="text-xs text-right">LEDGER AMOUNT</TableHead>
                  <TableHead className="text-xs text-right">BANK AMOUNT</TableHead>
                  <TableHead className="text-xs text-right">VARIANCE</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approval.matchedTransactions.map((tx) => (
                  <TableRow key={tx.refId}>
                    <TableCell className="font-mono text-sm">{tx.refId}</TableCell>
                    <TableCell className="text-sm">{tx.category}</TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatCurrency(tx.ledgerAmount, approval.currency)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatCurrency(tx.bankAmount, approval.currency)}
                    </TableCell>
                    <TableCell className={cn(
                      "text-right font-mono text-sm",
                      tx.variance === 0 && "text-success",
                      tx.variance < 0 && "text-destructive",
                      tx.variance > 0 && "text-warning"
                    )}>
                      {tx.variance === 0 ? '0.00' : tx.variance.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {approval.totalMatchedRows && (
              <p className="text-xs text-muted-foreground text-center mt-3">
                Showing {approval.matchedTransactions.length} of {approval.totalMatchedRows} matched rows
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Supporting Documents */}
      {approval.supportingDocuments && approval.supportingDocuments.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">Supporting Documents</h3>
          <div className="grid grid-cols-2 gap-3">
            {approval.supportingDocuments.map((doc) => (
              <Card 
                key={doc.id} 
                className="cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    {documentTypeIcons[doc.type] || <FileText className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {doc.size} • Uploaded by {doc.uploadedBy}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Remarks Input */}
      <Textarea
        placeholder="Add mandatory remarks for audit trail..."
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        className="min-h-[80px] resize-none"
      />

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-2 border-t">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" />
          Actions are logged securely
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={handleReject}
            disabled={isProcessing}
          >
            <X className="h-4 w-4 mr-2" />
            Reject
          </Button>
          <Button 
            onClick={handleApprove}
            disabled={isProcessing}
          >
            <Check className="h-4 w-4 mr-2" />
            Approve Request
          </Button>
        </div>
      </div>
    </div>
  );
}
