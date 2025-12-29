import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Settings, ShieldX } from "lucide-react";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Configuration() {
  const permissions = usePermissions();

  if (!permissions.canAccessConfiguration) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Configuration</h1>
            <p className="text-muted-foreground mt-1">
              Configure reconciliation rules, data sources, and system settings.
            </p>
          </div>

          <Alert variant="destructive" className="max-w-lg">
            <ShieldX className="h-4 w-4" />
            <AlertTitle>Access Restricted</AlertTitle>
            <AlertDescription>
              You don't have permission to access the Configuration module. 
              This feature is available to Admin users only.
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Configuration</h1>
          <p className="text-muted-foreground mt-1">
            Configure reconciliation rules, data sources, and system settings.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Settings className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Configuration Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display matching rules, tolerance settings, data source configurations, and user management (Admin only).
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
