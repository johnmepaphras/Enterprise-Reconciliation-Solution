import { ReconciliationType, reconciliationTypeMetadata, ReconciliationJob } from "@/types/reconciliation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertTriangle, Download, Filter } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ReconciliationRecordsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: ReconciliationJob;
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
const getColumnsForType = (type: ReconciliationType) => {
  switch (type) {
    case "bookings_invoicing":
      return ["S.No", "Booking Date", "PNR", "Booking ID", "Supplier ID", "Supplier Name", "Agent ID", "Agent Name", "Pax", "Base Fare", "YQ Tax", "YR Tax", "Other Charges", "Total", "Commission", "Other Fee", "Invoice Status", "Invoice Date", "Invoice #", "TAT", "Responsibility", "Remarks"];
    case "cancellation_credit_note":
      return ["S.No", "Booking Date", "PNR", "Booking ID", "Supplier", "Agent", "Pax", "Total", "Invoice #", "Cancel Date", "Cancel ID", "Cancel Pax", "Cancel Total", "Service Charge", "Net Refund", "CN Status", "CN #", "TAT", "Refund Status", "Refund Amt", "Refund Date", "Responsibility", "Remarks"];
    case "agent_master":
      return ["S.No", "Reco Month", "Agent Code (IWEEN)", "Agent Name (IWEEN)", "Creation Date", "Status (IWEEN)", "Agent Code (Navision)", "Agent Name (Navision)", "Status (Navision)", "Deviation", "Category", "Reconciled", "Responsible Person", "Remarks"];
    case "supplier_statement":
      return ["S.No", "Supplier Name", "Reco Month", "PNR", "Pax", "Supplier Invoice #", "IWEEN Invoice #", "Invoice Date", "Booking ID", "Amount (Supplier)", "Amount (IWEEN)", "Difference", "Exception Classification", "Responsible Person", "Closure Remarks", "Target Timeline", "Status", "Closure Date", "Remarks"];
    case "credit_card":
      return ["S.No", "Credit Card", "CC Number", "Transaction Date", "Supplier Code", "Supplier Name", "Ticket #", "Amount (CC)", "Passenger Name", "Charge Type", "PNR", "Booking ID", "Invoice #", "Booking Date", "Amount (IWEEN)", "Deviation", "Status", "Closure Date", "Remarks"];
    case "payment_gateway":
      return ["S.No", "Reco Month", "Transaction Date", "Agent Name", "Agent ID", "PG Transaction ID", "Amount (PG)", "Amount (Ledger)", "Difference", "PG Charges (Statement)", "PG Charges (Books)", "PG Charges Diff", "Category", "Status", "Timeline", "Closure Date", "Remarks"];
    case "commission_earned":
      return ["S.No", "Reco Month", "PNR", "Booking ID", "Pax", "Basic Fare", "YQ Tax", "YR Tax", "Other Charges", "Total", "Commission (Supplier)", "Commission % (Deal)", "Re-calculated Commission", "Difference", "Category", "Status", "Timeline", "Closure Date", "Remarks"];
    default:
      return ["ID", "Source ID", "Target ID", "Amount", "Status"];
  }
};

const renderFullRowForType = (type: ReconciliationType, record: any) => {
  switch (type) {
    case "bookings_invoicing":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.bookingDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell className="font-mono text-xs">{record.supplierId}</TableCell>
          <TableCell className="whitespace-nowrap">{record.supplierName}</TableCell>
          <TableCell className="font-mono text-xs">{record.agentId}</TableCell>
          <TableCell className="whitespace-nowrap">{record.agentName}</TableCell>
          <TableCell className="text-center">{record.numberOfPax}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.baseFare)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.yqTax)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.yrTax)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.otherCharges)}</TableCell>
          <TableCell className="text-right font-medium">{formatCurrency(record.total)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.commission)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.anyOtherFee)}</TableCell>
          <TableCell>
            <Badge variant={record.invoiceStatus === "Matched" ? "default" : record.invoiceStatus === "Variance" ? "secondary" : "destructive"} className={record.invoiceStatus === "Matched" ? "bg-success text-success-foreground" : ""}>
              {record.invoiceStatus}
            </Badge>
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.invoiceDate || "-"}</TableCell>
          <TableCell className="font-mono text-xs">{record.invoiceNumber || "-"}</TableCell>
          <TableCell className="text-center">{record.tatForInvoicing ?? "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.responsibility}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "cancellation_credit_note":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.bookingDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell className="whitespace-nowrap">{record.supplierName}</TableCell>
          <TableCell className="whitespace-nowrap">{record.agentName}</TableCell>
          <TableCell className="text-center">{record.numberOfPax}</TableCell>
          <TableCell className="text-right font-medium">{formatCurrency(record.total)}</TableCell>
          <TableCell className="font-mono text-xs">{record.invoiceNumber}</TableCell>
          <TableCell className="whitespace-nowrap">{record.cancellationDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.cancellationId}</TableCell>
          <TableCell className="text-center">{record.cancellationPax}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.cancellationTotal)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.serviceCharge)}</TableCell>
          <TableCell className="text-right font-medium">{formatCurrency(record.netRefund)}</TableCell>
          <TableCell>
            <Badge variant={record.creditNoteStatus === "Matched" ? "default" : "secondary"} className={record.creditNoteStatus === "Matched" ? "bg-success text-success-foreground" : ""}>
              {record.creditNoteStatus}
            </Badge>
          </TableCell>
          <TableCell className="font-mono text-xs">{record.creditNoteNumber || "-"}</TableCell>
          <TableCell className="text-center">{record.tatForCn ?? "-"}</TableCell>
          <TableCell>
            <Badge variant={record.refundStatus === "Completed" ? "default" : "secondary"} className={record.refundStatus === "Completed" ? "bg-success text-success-foreground" : ""}>
              {record.refundStatus}
            </Badge>
          </TableCell>
          <TableCell className="text-right">{formatCurrency(record.refundAmount)}</TableCell>
          <TableCell className="whitespace-nowrap">{record.refundDate || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.responsibility}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "agent_master":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.recoMonth}</TableCell>
          <TableCell className="font-mono text-xs">{record.agentCodeIween}</TableCell>
          <TableCell className="whitespace-nowrap">{record.agentNameIween}</TableCell>
          <TableCell className="whitespace-nowrap">{record.creationDate}</TableCell>
          <TableCell>
            <Badge variant={record.statusIween === "Active" ? "default" : "secondary"} className={record.statusIween === "Active" ? "bg-success text-success-foreground" : ""}>
              {record.statusIween}
            </Badge>
          </TableCell>
          <TableCell className="font-mono text-xs">{record.agentCodeNavision || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.agentNameNavision || "-"}</TableCell>
          <TableCell>
            {record.statusNavision ? (
              <Badge variant={record.statusNavision === "Active" ? "default" : "secondary"} className={record.statusNavision === "Active" ? "bg-success text-success-foreground" : ""}>
                {record.statusNavision}
              </Badge>
            ) : "-"}
          </TableCell>
          <TableCell className="text-center">{record.deviation ? "Yes" : "No"}</TableCell>
          <TableCell className="text-xs max-w-[200px] truncate">{record.category || "-"}</TableCell>
          <TableCell>
            {record.reconciled ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-destructive" />}
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.responsiblePerson}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "supplier_statement":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.supplierName}</TableCell>
          <TableCell className="whitespace-nowrap">{record.recoMonth}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="text-center">{record.numberOfPax}</TableCell>
          <TableCell className="font-mono text-xs">{record.supplierInvoiceNumber}</TableCell>
          <TableCell className="font-mono text-xs">{record.iweenInvoiceNumber || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.invoiceDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId || "-"}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.invoiceAmountSupplier)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.invoiceAmountIween)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell className="text-xs max-w-[150px] truncate">{record.exceptionClassification || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.responsiblePerson}</TableCell>
          <TableCell className="max-w-[120px] truncate">{record.closureRemarks || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.targetTimeline || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.closureDate || "-"}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "credit_card":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.creditCard}</TableCell>
          <TableCell className="font-mono text-xs">{record.creditCardNumber}</TableCell>
          <TableCell className="whitespace-nowrap">{record.transactionDate}</TableCell>
          <TableCell className="font-mono text-xs">{record.supplierCode}</TableCell>
          <TableCell className="whitespace-nowrap">{record.supplierName}</TableCell>
          <TableCell className="font-mono text-xs">{record.ticketNumber}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountCcStatement)}</TableCell>
          <TableCell className="whitespace-nowrap">{record.passengerName}</TableCell>
          <TableCell>{record.chargeType}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId || "-"}</TableCell>
          <TableCell className="font-mono text-xs">{record.invoiceNumber || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.bookingDate || "-"}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountIween)}</TableCell>
          <TableCell className={`text-right font-medium ${record.deviation !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.deviation)}
          </TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.closureDate || "-"}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "payment_gateway":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.recoMonth}</TableCell>
          <TableCell className="whitespace-nowrap">{record.transactionDate}</TableCell>
          <TableCell className="whitespace-nowrap">{record.agentName}</TableCell>
          <TableCell className="font-mono text-xs">{record.agentId}</TableCell>
          <TableCell className="font-mono text-xs">{record.pgTransactionId}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountPg)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.amountAgentLedger)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell className="text-right">{formatCurrency(record.pgChargesPgStatement)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.pgChargesBooks)}</TableCell>
          <TableCell className={`text-right ${record.pgChargesDifference !== 0 ? "text-destructive" : ""}`}>
            {formatCurrency(record.pgChargesDifference)}
          </TableCell>
          <TableCell className="text-xs max-w-[180px] truncate">{record.category || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.timeline || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.closureDate || "-"}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    case "commission_earned":
      return (
        <TableRow key={record.id}>
          <TableCell className="font-medium">{record.sNo}</TableCell>
          <TableCell className="whitespace-nowrap">{record.recoMonth}</TableCell>
          <TableCell className="font-mono text-xs">{record.pnr}</TableCell>
          <TableCell className="font-mono text-xs">{record.bookingId}</TableCell>
          <TableCell className="text-center">{record.numberOfPax}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.basicFare)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.yqTax)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.yrTax)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.otherCharges)}</TableCell>
          <TableCell className="text-right font-medium">{formatCurrency(record.total)}</TableCell>
          <TableCell className="text-right">{formatCurrency(record.commissionSupplierStatement)}</TableCell>
          <TableCell className="text-center">{record.commissionPercentDealSheet}%</TableCell>
          <TableCell className="text-right">{formatCurrency(record.recalculatedCommission)}</TableCell>
          <TableCell className={`text-right font-medium ${record.difference !== 0 ? "text-destructive" : "text-success"}`}>
            {formatCurrency(record.difference)}
          </TableCell>
          <TableCell className="text-xs max-w-[200px] truncate">{record.category || "-"}</TableCell>
          <TableCell>
            <Badge variant={record.status === "Closed" ? "default" : "secondary"} className={record.status === "Closed" ? "bg-success text-success-foreground" : ""}>
              {record.status}
            </Badge>
          </TableCell>
          <TableCell className="whitespace-nowrap">{record.timelineForClosure || "-"}</TableCell>
          <TableCell className="whitespace-nowrap">{record.closureDate || "-"}</TableCell>
          <TableCell className="max-w-[150px] truncate">{record.remarks || "-"}</TableCell>
        </TableRow>
      );
    default:
      return null;
  }
};

export function ReconciliationRecordsDialog({ open, onOpenChange, job, records }: ReconciliationRecordsDialogProps) {
  const metadata = reconciliationTypeMetadata[job.reconciliationType];
  const totalRecords = records.matched.length + records.unmatched.length + records.variance.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] w-full h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">{job.name} - Detailed Records</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {metadata.sourceALabel} ↔ {metadata.sourceBLabel} • Match Key: {metadata.matchKey} • {totalRecords} Total Records
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="matched" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 pt-4">
            <TabsList className="grid w-full max-w-md grid-cols-3">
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
          </div>

          {(["matched", "unmatched", "variance"] as const).map((tab) => (
            <TabsContent key={tab} value={tab} className="flex-1 overflow-hidden px-6 pb-6 mt-4">
              {records[tab].length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No {tab} records found
                </div>
              ) : (
                <div className="border rounded-lg h-full overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className="min-w-max">
                      <Table>
                        <TableHeader className="sticky top-0 bg-muted/80 backdrop-blur-sm z-10">
                          <TableRow>
                            {getColumnsForType(job.reconciliationType).map((col) => (
                              <TableHead key={col} className="text-xs font-medium whitespace-nowrap px-3">
                                {col}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {records[tab].map((record) => renderFullRowForType(job.reconciliationType, record))}
                        </TableBody>
                      </Table>
                    </div>
                  </ScrollArea>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
