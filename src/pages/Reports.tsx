import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function Reports() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1">
            Generate and export reconciliation reports and analytics.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Reports Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display report templates, scheduled reports, and data visualization dashboards.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
