import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Plus,
  Search,
  Building2,
  FileText,
  Settings2,
  ArrowUpDown,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Archive,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { templateService } from "@/services/template-service";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { TemplateStatus, TemplateType, TemplateFilters } from "@/types/template";
import { toast } from "sonner";

const statusConfig: Record<TemplateStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  active: { label: "Active", variant: "default" },
  draft: { label: "Draft", variant: "secondary" },
  archived: { label: "Archived", variant: "outline" },
};

const typeConfig: Record<TemplateType, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  financial: { label: "Financial", icon: Building2 },
  operational: { label: "Operational", icon: Settings2 },
  transactional: { label: "Transactional", icon: FileText },
};

const ITEMS_PER_PAGE = 10;

export default function Templates() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<TemplateFilters>({
    status: "all",
    type: "all",
    search: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);

  const { data: templates = [], isLoading, error } = useQuery({
    queryKey: ["templates", filters],
    queryFn: () => templateService.getTemplates(filters),
  });

  const totalPages = Math.ceil(templates.length / ITEMS_PER_PAGE);
  const paginatedTemplates = templates.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleStatusFilter = (status: TemplateStatus | "all") => {
    setFilters(prev => ({ ...prev, status }));
    setCurrentPage(1);
  };

  const handleTypeFilter = (type: TemplateType | "all") => {
    setFilters(prev => ({ ...prev, type }));
    setCurrentPage(1);
  };

  const handleSearch = (search: string) => {
    setFilters(prev => ({ ...prev, search }));
    setCurrentPage(1);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTemplates(paginatedTemplates.map(t => t.id));
    } else {
      setSelectedTemplates([]);
    }
  };

  const handleSelectTemplate = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedTemplates(prev => [...prev, id]);
    } else {
      setSelectedTemplates(prev => prev.filter(t => t !== id));
    }
  };

  const handleArchive = async (id: string) => {
    const result = await templateService.updateTemplateStatus(id, "archived");
    if (result.success) {
      toast.success("Template archived successfully");
    }
  };

  const handleDuplicate = (id: string) => {
    toast.success("Template duplicated successfully");
    navigate(`/templates/new?duplicate=${id}`);
  };

  const handleDelete = async (id: string) => {
    const result = await templateService.deleteTemplate(id);
    if (result.success) {
      toast.success("Template deleted successfully");
    }
  };

  const TypeBadge = ({ type }: { type: TemplateType }) => {
    const config = typeConfig[type];
    const Icon = config.icon;
    return (
      <Badge variant="outline" className="gap-1.5 font-normal">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <RequirePermission permission="isAdmin" showAccessDenied>
      <AppLayout>
        <div className="flex-1 space-y-6 p-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <span>Home</span>
                <span>/</span>
                <span className="text-foreground">Templates</span>
              </div>
              <h1 className="text-2xl font-semibold text-foreground">Reconciliation Templates</h1>
              <p className="text-muted-foreground mt-1">
                Manage and configure your reusable reconciliation logic for financial and operational data.
              </p>
            </div>
            <Button onClick={() => navigate("/templates/new")} className="gap-2">
              <Plus className="h-4 w-4" />
              Create New Template
            </Button>
          </div>

          {/* Filters */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by template name or ID..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                {(["all", "active", "draft", "archived"] as const).map((status) => (
                  <Button
                    key={status}
                    variant={filters.status === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleStatusFilter(status)}
                  >
                    {status === "all" ? "All Templates" : statusConfig[status]?.label || status}
                  </Button>
                ))}
              </div>
              <Button variant="ghost" size="icon">
                <ArrowUpDown className="h-4 w-4" />
              </Button>
            </div>

            {/* Type Tabs */}
            <div className="flex items-center gap-6 border-b">
              {(["all", "financial", "operational", "transactional"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeFilter(type)}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                    filters.type === type
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {type === "all" ? "All Types" : typeConfig[type]?.label || type}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        paginatedTemplates.length > 0 &&
                        selectedTemplates.length === paginatedTemplates.length
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="min-w-[200px]">TEMPLATE NAME & ID</TableHead>
                  <TableHead>TYPE</TableHead>
                  <TableHead className="min-w-[300px]">DESCRIPTION</TableHead>
                  <TableHead>LAST MODIFIED</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead className="w-12">ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                  ))
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-destructive">
                      Error loading templates
                    </TableCell>
                  </TableRow>
                ) : paginatedTemplates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No templates found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedTemplates.map((template) => (
                    <TableRow
                      key={template.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => navigate(`/templates/${template.id}`)}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedTemplates.includes(template.id)}
                          onCheckedChange={(checked) =>
                            handleSelectTemplate(template.id, !!checked)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{template.name}</div>
                          <div className="text-xs text-muted-foreground">
                            ID: {template.id}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <TypeBadge type={template.type} />
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate text-muted-foreground">
                        {template.description}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {format(new Date(template.updatedAt), "MMM dd, yyyy")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          by {template.modifiedBy}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig[template.status].variant}>
                          {statusConfig[template.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => navigate(`/templates/${template.id}/edit`)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicate(template.id)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleArchive(template.id)}>
                              <Archive className="h-4 w-4 mr-2" />
                              Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDelete(template.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            {templates.length > 0 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                  <span className="font-medium">
                    {Math.min(currentPage * ITEMS_PER_PAGE, templates.length)}
                  </span>{" "}
                  of <span className="font-medium">{templates.length}</span> templates
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  {Array.from({ length: Math.min(3, totalPages) }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="w-8"
                    >
                      {page}
                    </Button>
                  ))}
                  {totalPages > 3 && (
                    <>
                      <span className="text-muted-foreground">...</span>
                      <Button
                        variant={currentPage === totalPages ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(totalPages)}
                        className="w-8"
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </AppLayout>
    </RequirePermission>
  );
}
