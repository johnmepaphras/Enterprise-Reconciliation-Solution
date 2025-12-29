import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AuditLogEntry } from "@/services/audit-log-service";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  X, 
  Download,
  ExternalLink,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface AuditEventDetailProps {
  log: AuditLogEntry | null;
  onClose: () => void;
}

export function AuditEventDetail({ log, onClose }: AuditEventDetailProps) {
  if (!log) return null;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="fixed inset-y-0 right-0 w-[400px] bg-card border-l shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="font-semibold">Event Details</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {getInitials(log.userName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{log.userName}</p>
              <p className="text-xs text-muted-foreground">IP: {log.ipAddress}</p>
            </div>
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Event ID</p>
              <p className="font-mono">#{log.id}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Timestamp</p>
              <p>{format(new Date(log.timestamp), 'MMM d, yyyy HH:mm:ss')}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Resource</p>
              <a href="#" className="text-primary hover:underline flex items-center gap-1">
                Rule #{log.resourceId}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Device</p>
              <p>{log.device}</p>
            </div>
          </div>

          {/* Change Diff */}
          {log.changes && (
            <div>
              <h3 className="text-sm font-medium mb-2">CHANGE DIFF</h3>
              <Card className="bg-muted/50 overflow-hidden">
                <CardContent className="p-3 font-mono text-xs space-y-1">
                  <p className="text-muted-foreground">// Previous State</p>
                  <p className="text-destructive">- "{log.changes.field}": {JSON.stringify(log.changes.oldValue)}</p>
                  <p className="text-muted-foreground mt-2">// New State</p>
                  <p className="text-success">+ "{log.changes.field}": {JSON.stringify(log.changes.newValue)}</p>
                  <p className="text-success">+ "updated_by": "{log.userEmail}"</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Full Payload */}
          {log.details && (
            <div>
              <h3 className="text-sm font-medium mb-2">FULL PAYLOAD</h3>
              <Card className="bg-muted/50 overflow-hidden">
                <CardContent className="p-3">
                  <pre className="font-mono text-xs text-muted-foreground overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t">
        <Button variant="outline" className="w-full">
          <Download className="h-4 w-4 mr-2" />
          Download Event Log (JSON)
        </Button>
      </div>
    </div>
  );
}
