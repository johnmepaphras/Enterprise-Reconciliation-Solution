import { AuditStats } from "@/services/audit-log-service";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, TrendingUp, AlertTriangle, Trash2, ExternalLink } from "lucide-react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from "recharts";

interface AuditActivityVolumeProps {
  stats: AuditStats | undefined;
  isLoading?: boolean;
}

export function AuditActivityVolume({ stats, isLoading }: AuditActivityVolumeProps) {
  if (isLoading || !stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-24 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const percentChange = 12; // Mock percentage change

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex gap-8">
          {/* Chart Section */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">ACTIVITY VOLUME</h3>
                <p className="text-xs text-muted-foreground">Events recorded in last 24h</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">{stats.totalEvents.toLocaleString()}</p>
                <p className="text-xs text-success flex items-center justify-end gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +{percentChange}%
                </p>
              </div>
            </div>
            <div className="h-24 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.hourlyVolume}>
                  <XAxis 
                    dataKey="hour" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    interval={3}
                  />
                  <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                    {stats.hourlyVolume.map((_, index) => (
                      <Cell 
                        key={index} 
                        fill={index === stats.hourlyVolume.length - 4 ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground) / 0.3)'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Critical Events Sidebar */}
          <div className="w-[180px] border-l pl-6">
            <h3 className="text-sm font-medium text-primary mb-1">CRITICAL EVENTS</h3>
            <p className="text-xs text-muted-foreground mb-4">Requires attention</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  <span className="text-sm">Failed Logins</span>
                </div>
                <span className="font-bold">{stats.failedLogins}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trash2 className="h-4 w-4 text-destructive" />
                  <span className="text-sm">Rule Deletions</span>
                </div>
                <span className="font-bold">{stats.ruleDeletions}</span>
              </div>
            </div>

            <Button variant="link" size="sm" className="text-primary p-0 h-auto mt-4">
              View Security Report
              <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
