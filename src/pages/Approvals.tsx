import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { CheckSquare, ShieldX } from "lucide-react";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Approvals() {
  const permissions = usePermissions();

  if (!permissions.canAccessApprovals) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
            <p className="text-muted-foreground mt-1">
              Review and approve pending reconciliation actions.
            </p>
          </div>

          <Alert variant="destructive" className="max-w-lg">
            <ShieldX className="h-4 w-4" />
            <AlertTitle>Access Restricted</AlertTitle>
            <AlertDescription>
              You don't have permission to access the Approvals module. 
              This feature is available to Admin and Manager roles only.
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
          <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
          <p className="text-muted-foreground mt-1">
            Review and approve pending reconciliation actions.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CheckSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-lg mb-2">Approvals Module</CardTitle>
            <p className="text-muted-foreground text-center max-w-md">
              This module will display approval queues, approval history, and role-based approval workflows.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
