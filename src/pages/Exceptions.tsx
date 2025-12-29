import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function Exceptions() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Exceptions</h1>
          <p className="text-muted-foreground mt-1">
            Review and resolve data exceptions and mismatches.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <AlertTriangle className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Exceptions Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display unmatched records, exception queues, and resolution workflows.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
