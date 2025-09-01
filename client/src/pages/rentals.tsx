import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Eye, Edit, X } from "lucide-react";
import { Link } from "wouter";
import type { RentalWithDetails } from "@shared/schema";

export default function Rentals() {
  const [filters, setFilters] = useState({
    status: "all",
    supplier: "",
    startDate: "",
  });

  const { data: rentals, isLoading } = useQuery<RentalWithDetails[]>({
    queryKey: ["/api/rentals"],
  });

  const filteredRentals = rentals?.filter((rental) => {
    if (filters.status && filters.status !== "all" && rental.status !== filters.status) return false;
    if (filters.supplier && !rental.supplier?.name?.toLowerCase().includes(filters.supplier.toLowerCase())) return false;
    if (filters.startDate && !rental.startDate.toString().includes(filters.startDate)) return false;
    return true;
  });

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(parseFloat(value));
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  return (
    <MainLayout
      title="Minhas Locações"
      subtitle="Equipamentos que você alugou de fornecedores"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-foreground">Minhas Locações</h3>
          <p className="text-muted-foreground">Equipamentos que você alugou</p>
        </div>
        <Link href="/rentals/new">
          <Button data-testid="button-new-rental">
            <Plus className="mr-2" size={16} />
            Nova Locação
          </Button>
        </Link>
      </div>
      
      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="status-filter">Status</Label>
              <Select 
                value={filters.status} 
                onValueChange={(value) => setFilters({ ...filters, status: value })}
              >
                <SelectTrigger data-testid="select-status-filter">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Ativas</SelectItem>
                  <SelectItem value="pending">Pendentes</SelectItem>
                  <SelectItem value="overdue">Atrasadas</SelectItem>
                  <SelectItem value="completed">Finalizadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="supplier-filter">Fornecedor</Label>
              <Input
                id="supplier-filter"
                placeholder="Buscar fornecedor..."
                value={filters.supplier}
                onChange={(e) => setFilters({ ...filters, supplier: e.target.value })}
                data-testid="input-supplier-filter"
              />
            </div>
            <div>
              <Label htmlFor="date-filter">Data Início</Label>
              <Input
                id="date-filter"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                data-testid="input-date-filter"
              />
            </div>
            <div className="flex items-end">
              <Button className="w-full" data-testid="button-apply-filters">
                <Search className="mr-2" size={16} />
                Filtrar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Rentals Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Equipamento</TableHead>
                <TableHead>Data Início</TableHead>
                <TableHead>Data Fim</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filteredRentals?.length ? (
                filteredRentals.map((rental) => (
                  <TableRow key={rental.id} data-testid={`rental-row-${rental.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{rental.customer.name}</p>
                        <p className="text-sm text-muted-foreground">{rental.customer.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{rental.product.name}</p>
                        <p className="text-sm text-muted-foreground">Código: {rental.product.code}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-foreground">{formatDate(rental.startDate)}</TableCell>
                    <TableCell className="text-foreground">{formatDate(rental.endDate)}</TableCell>
                    <TableCell className="font-medium text-foreground">{formatCurrency(rental.totalAmount)}</TableCell>
                    <TableCell>
                      <StatusBadge status={rental.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-view-rental-${rental.id}`}
                        >
                          <Eye size={16} className="text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-edit-rental-${rental.id}`}
                        >
                          <Edit size={16} className="text-green-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-cancel-rental-${rental.id}`}
                        >
                          <X size={16} className="text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhuma locação encontrada
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination */}
        {filteredRentals && filteredRentals.length > 10 && (
          <div className="border-t border-border px-4 py-3 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Mostrando 1-10 de {filteredRentals.length} resultados
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" data-testid="button-prev-page">
                Anterior
              </Button>
              <Button variant="default" size="sm" data-testid="button-page-1">1</Button>
              <Button variant="outline" size="sm" data-testid="button-page-2">2</Button>
              <Button variant="outline" size="sm" data-testid="button-page-3">3</Button>
              <Button variant="outline" size="sm" data-testid="button-next-page">
                Próximo
              </Button>
            </div>
          </div>
        )}
      </Card>
    </MainLayout>
  );
}
