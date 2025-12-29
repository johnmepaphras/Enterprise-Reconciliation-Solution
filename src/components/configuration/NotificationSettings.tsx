import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { NotificationConfig } from "@/services/configuration-service";
import { Bell, Mail, Smartphone } from "lucide-react";

interface NotificationSettingsProps {
  configs: NotificationConfig[];
  isLoading?: boolean;
  onUpdate: (id: string, updates: Partial<NotificationConfig>) => Promise<void>;
}

export function NotificationSettings({ 
  configs, 
  isLoading = false, 
  onUpdate 
}: NotificationSettingsProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleToggle = async (config: NotificationConfig, field: 'emailEnabled' | 'inAppEnabled', value: boolean) => {
    setUpdatingId(`${config.id}-${field}`);
    try {
      await onUpdate(config.id, { [field]: value });
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {configs.map((config) => (
        <Card key={config.id}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Bell className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{config.eventType}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {config.recipients.slice(0, 2).map((recipient) => (
                      <Badge key={recipient} variant="outline" className="text-xs">
                        {recipient}
                      </Badge>
                    ))}
                    {config.recipients.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{config.recipients.length - 2} more
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Email</span>
                  <Switch
                    checked={config.emailEnabled}
                    onCheckedChange={(checked) => handleToggle(config, 'emailEnabled', checked)}
                    disabled={updatingId === `${config.id}-emailEnabled`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">In-App</span>
                  <Switch
                    checked={config.inAppEnabled}
                    onCheckedChange={(checked) => handleToggle(config, 'inAppEnabled', checked)}
                    disabled={updatingId === `${config.id}-inAppEnabled`}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
