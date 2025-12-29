import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Link } from "react-router-dom";

interface MatchedVsUnmatchedProps {
  matched: number;
  unmatched: number;
  isLoading?: boolean;
}

export function MatchedVsUnmatched({
  matched,
  unmatched,
  isLoading = false,
}: MatchedVsUnmatchedProps) {
  const total = matched + unmatched;
  const matchRate = total > 0 ? ((matched / total) * 100).toFixed(1) : 0;

  const data = [
    { name: 'Matched', value: matched, color: 'hsl(var(--success))' },
    { name: 'Unmatched', value: unmatched, color: 'hsl(var(--warning))' },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Matched vs Unmatched</CardTitle>
          <Link 
            to="/reconciliations" 
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            View details →
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[200px]">
            <Skeleton className="h-32 w-32 rounded-full" />
          </div>
        ) : (
          <div className="relative">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value: number) => [value.toLocaleString(), 'Records']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-2xl font-bold">{matchRate}%</p>
                <p className="text-xs text-muted-foreground">Match Rate</p>
              </div>
            </div>
          </div>
        )}
        
        {!isLoading && (
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-success" />
              <span className="text-sm text-muted-foreground">
                Matched ({matched.toLocaleString()})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-warning" />
              <span className="text-sm text-muted-foreground">
                Unmatched ({unmatched.toLocaleString()})
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
