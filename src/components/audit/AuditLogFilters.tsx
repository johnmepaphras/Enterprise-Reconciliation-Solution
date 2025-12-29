import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AuditFilters, AuditAction, AuditCategory } from "@/services/audit-log-service";
import { format } from "date-fns";
import { CalendarIcon, Search, X, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuditLogFiltersProps {
  filters: AuditFilters;
  onFiltersChange: (filters: AuditFilters) => void;
  users: { id: string; name: string }[];
  isLoading?: boolean;
}

const actionLabels: Record<AuditAction, string> = {
  login: 'Login',
  logout: 'Logout',
  view: 'View',
  create: 'Create',
  update: 'Update',
  delete: 'Delete',
  approve: 'Approve',
  reject: 'Reject',
  assign: 'Assign',
  escalate: 'Escalate',
  export: 'Export',
  import: 'Import',
  configure: 'Configure',
  run: 'Run',
};

const categoryLabels: Record<AuditCategory, string> = {
  authentication: 'Authentication',
  reconciliation: 'Reconciliation',
  exception: 'Exception',
  approval: 'Approval',
  configuration: 'Configuration',
  report: 'Report',
  user_management: 'User Management',
};

export function AuditLogFilters({
  filters,
  onFiltersChange,
  users,
  isLoading = false,
}: AuditLogFiltersProps) {
  const [dateFrom, setDateFrom] = useState<Date | undefined>(
    filters.dateFrom ? new Date(filters.dateFrom) : undefined
  );
  const [dateTo, setDateTo] = useState<Date | undefined>(
    filters.dateTo ? new Date(filters.dateTo) : undefined
  );

  const handleDateFromChange = (date: Date | undefined) => {
    setDateFrom(date);
    onFiltersChange({
      ...filters,
      dateFrom: date?.toISOString(),
    });
  };

  const handleDateToChange = (date: Date | undefined) => {
    setDateTo(date);
    onFiltersChange({
      ...filters,
      dateTo: date?.toISOString(),
    });
  };

  const handleUserChange = (userId: string) => {
    onFiltersChange({
      ...filters,
      userId: userId === 'all' ? undefined : userId,
    });
  };

  const handleActionChange = (action: string) => {
    if (action === 'all') {
      onFiltersChange({ ...filters, action: undefined });
    } else {
      onFiltersChange({ ...filters, action: [action as AuditAction] });
    }
  };

  const handleCategoryChange = (category: string) => {
    if (category === 'all') {
      onFiltersChange({ ...filters, category: undefined });
    } else {
      onFiltersChange({ ...filters, category: [category as AuditCategory] });
    }
  };

  const handleSearchChange = (search: string) => {
    onFiltersChange({ ...filters, search: search || undefined });
  };

  const clearFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    onFiltersChange({});
  };

  const hasActiveFilters = 
    filters.dateFrom || 
    filters.dateTo || 
    filters.userId || 
    filters.action?.length || 
    filters.category?.length || 
    filters.search;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <Label className="text-xs text-muted-foreground mb-1.5 block">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Date From */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">From Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[140px] justify-start text-left font-normal",
                  !dateFrom && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFrom ? format(dateFrom, "MMM d, yyyy") : "Start"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateFrom}
                onSelect={handleDateFromChange}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Date To */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">To Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[140px] justify-start text-left font-normal",
                  !dateTo && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateTo ? format(dateTo, "MMM d, yyyy") : "End"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateTo}
                onSelect={handleDateToChange}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* User filter */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">User</Label>
          <Select
            value={filters.userId || 'all'}
            onValueChange={handleUserChange}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All users</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Action filter */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Action</Label>
          <Select
            value={filters.action?.[0] || 'all'}
            onValueChange={handleActionChange}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All actions</SelectItem>
              {Object.entries(actionLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Category filter */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Category</Label>
          <Select
            value={filters.category?.[0] || 'all'}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Active filters summary */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {filters.dateFrom && (
            <Badge variant="secondary">
              From: {format(new Date(filters.dateFrom), "MMM d")}
            </Badge>
          )}
          {filters.dateTo && (
            <Badge variant="secondary">
              To: {format(new Date(filters.dateTo), "MMM d")}
            </Badge>
          )}
          {filters.userId && (
            <Badge variant="secondary">
              User: {users.find(u => u.id === filters.userId)?.name}
            </Badge>
          )}
          {filters.action?.map((a) => (
            <Badge key={a} variant="secondary">
              {actionLabels[a]}
            </Badge>
          ))}
          {filters.category?.map((c) => (
            <Badge key={c} variant="secondary">
              {categoryLabels[c]}
            </Badge>
          ))}
          {filters.search && (
            <Badge variant="secondary">
              Search: "{filters.search}"
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
