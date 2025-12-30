import { ReconciliationType, reconciliationTypeMetadata } from "@/types/reconciliation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

interface ReconciliationRecordsTableProps {
  reconciliationType: ReconciliationType;
  records: {
    matched: any[];
    unmatched: any[];
    variance: any[];
  };
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

// Column definitions for each reconciliation type
const getColumnsForType = (type: ReconciliationType, tab: "matched" | "unmatched" | "variance") => {
  switch (type) {
    case "bookings_invoicing":
      return ["S.No", "Booking Date", "PNR", "Booking ID", "Supplier", "Agent", "Pax", "Total", "Invoice #", "Status"];
    case "cancellation_credit_note":
      return ["S.No", "PNR", "Booking ID", "Cancellation Date", "Cancellation ID", "Net Refund", "CN #", "CN Status", "Refund Status"];
    case "agent_master":
      return ["S.No", "Agent Code (IWEEN)", "Agent Name (IWEEN)", "Agent Code (Navision)", "Status", "Category", "Reconciled"];
    case "supplier_statement":
      return ["S.No", "PNR", "Supplier Invoice #", "IWEEN Invoice #", "Amount (Supplier)", "Amount (IWEEN)", "Difference", "Status"];
    case "credit_card":
      return ["S.No", "CC Number", "Transaction Date", "Ticket #", "Amount (CC)", "Amount (IWEEN)", "Deviation", "Status"];
    case "payment_gateway":
      return ["S.No", "Transaction Date", "Agent", "PG Transaction ID", "Amount (PG)", "Amount (Ledger)", "Difference", "Status"];
    case "commission_earned":
      return ["S.No", "PNR", "Booking ID", "Total", "Commission (Supplier)", "Commission (Calculated)", "Difference", "Status"];
    default:
      return ["ID", "Source ID", "Target ID", "Amount", "Status"];
  }
};

const renderRowForType = (type: ReconciliationType, record: any, index: number) => {
  switch (type) {
    case "bookings_invoicing":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell>{record.bookingDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell>{record.supplierName}</TableCell>
          <TableCell>{record.agentName}</TableCell>
          <TableCell className="text-center">{record.numberOfPax}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.total)}</TableCell>
          <TableCell className="font-mono text-xs">{record.invoiceNumber || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.invoiceStatus === "Matched" ? "default" : record.invoiceStatus === "Variance" ? "secondary" : "destructive"} className={record.invoiceStatus === "Matched" ? "bg-success text-success-foreground" : ""}>
              {record.invoiceStatus}
            </Badge>
          </TableCell>
        </TableRow>
      );
    case "cancellation_credit_note":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell>{record.cancellationDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.cancellationId}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.netRefund)}</TableCell>
          <TableCell className="font-mono text-xs">{record.creditNoteNumber || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.creditNoteStatus === "Matched" ? "default" : "secondary"} className={record.creditNoteStatus === "Matched" ? "bg-success text-success-foreground" : ""}>
              {record.creditNoteStatus}
            </Badge>
          </TableCell>
          <TableCell>
            <Badge variant={record.refundStatus === "Completed" ? "default" : "secondary"} className={record.refundStatus === "Completed" ? "bg-success text-success-foreground" : ""}>
              {record.refundStatus}
            </Badge>
          </TableCell>
        </TableRow>
      );
    case "agent_master":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="font-mono text-xs">{record.agentCodeIween}</TableCell>
          <TableCell>{record.agentNameIween}</TableCell>
          <TableCell className="font-mono text-xs">{record.agentCodeNavision || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.statusIween === "Active" ? "default" : "secondary"} className={record.statusIween === "Active" ? "bg-success text-success-foreground" : ""}>
              {record.statusIween}
            </Badge>
          </TableCell>
          <TableCell className="text-xs">{record.category || "-"}</TableCell>
          <TableCell>
            {record.reconciled ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-destructive" />}
          </TableCell>
        </TableRow>
      );
    case "supplier_statement":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.supplierInvoiceNumber}</TableCell>
          <TableCell className="font-mono text-xs">{record.iweenInvoiceNumber || "-"}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.invoiceAmountSupplier)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.invoiceAmountIween)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
        </TableRow>
      );
    case "credit_card":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="font-mono text-xs">{record.creditCardNumber}</TableCell>
          <TableCell>{record.transactionDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.ticketNumber}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountCcStatement)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountIween)}</TableCell>
          <TableCell className={`text-right font-medium ${record.deviation !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.deviation)}
          </TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
        </TableRow>
      );
    case "payment_gateway":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell>{record.transactionDate}</TableCell>
          <TableCell>{record.agentName}</TableCell>
          <TableCell className="font-mono text-xs">{record.pgTransactionId}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountPg)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountAgentLedger)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
        </TableRow>
      );
    case "commission_earned":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.total)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.commissionSupplierStatement)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.recalculatedCommission)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
        </TableRow>
      );
    default:
      return null;
  }
};

export function ReconciliationRecordsTable({ reconciliationType, records }: ReconciliationRecordsTableProps) {
  const metadata = reconciliationTypeMetadata[reconciliationType];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Detailed Records</h3>
        <span className="text-xs text-muted-foreground">Match Key: {metadata.matchKey}</span>
      </div>
      
      <Tabs defaultValue="matched" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="matched" className="flex items-center gap-2">
            <CheckCircle2 className="h-3 w-3" />
            Matched ({records.matched.length})
          </TabsTrigger>
          <TabsTrigger value="unmatched" className="flex items-center gap-2">
            <XCircle className="h-3 w-3" />
            Unmatched ({records.unmatched.length})
          </TabsTrigger>
          <TabsTrigger value="variance" className="flex items-center gap-2">
            <AlertTriangle className="h-3 w-3" />
            Variance ({records.variance.length})
          </TabsTrigger>
        </TabsList>

        {(["matched", "unmatched", "variance"] as const).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-4">
            {records[tab].length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No {tab} records found
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      {getColumnsForType(reconciliationType, tab).map((col) => (
                        <TableHead key={col} className="text-xs font-medium">{col}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records[tab].map((record, index) => renderRowForType(reconciliationType, record, index))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
