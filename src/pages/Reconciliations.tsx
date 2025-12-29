import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileSearch } from "lucide-react";

export default function Reconciliations() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reconciliations</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor your reconciliation processes.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileSearch className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Reconciliations Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display reconciliation jobs, matching results, and data source configurations.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
