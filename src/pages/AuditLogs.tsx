import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { ClipboardList } from "lucide-react";

export default function AuditLogs() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Audit Logs</h1>
          <p className="text-muted-foreground mt-1">
            View system activity and user action history.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Audit Logs Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display user actions, system events, and compliance audit trails.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
