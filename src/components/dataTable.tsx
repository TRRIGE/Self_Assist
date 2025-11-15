"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  VisibilityState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
} from "@tanstack/react-table";
import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { ChevronDown, ArrowUpDown } from "lucide-react";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  filter: string;
  sort: string;
}

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DataTable<TData, TValue>({
  columns,
  data,
  filter,
  sort,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
  });

  return (
    <>
      <div className="flex items-center py-4">
        <Input
          placeholder={"Filters"}
          value={(table.getColumn(filter)?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn(filter)?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column: any) => column.getCanHide())
              .map((column: any) => {
                let displayName = "";

                if (typeof column.columnDef.header === "string") {
                  displayName = column.columnDef.header;
                } else if (typeof column.columnDef.header === "function") {
                  displayName = column.id
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str:any) => str.toUpperCase());
                } else {
                  displayName = column.id;
                }

                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value: any) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {displayName}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
        <Table>
          <TableHeader className="bg-gray-100 dark:bg-neutral-800">
            {table.getHeaderGroups().map((headerGroup: any) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header: any) => {
                  const columnHeader = header.column.columnDef.header;
                  const isButtonHeader = typeof columnHeader === "function";

                  const displayContent = isButtonHeader
                    ? columnHeader(header.getContext())
                    : columnHeader || sort;

                  return (
                    <TableHead
                      className={`px-6 py-3 whitespace-normal break-words text-sm font-medium ${
                        [
                          "user_count",
                          "template_id",
                          "report_name",
                          "Action",
                          "progress",
                          "mandatory",
                          "turnover_percentage",
                          "Details",
                          "Edit",
                        ].includes(header.column.id)
                          ? "text-center"
                          : "text-left"
                      }`}
                      key={header.id}
                    >
                      {header.isPlaceholder
                        ? null
                        : isButtonHeader
                        ? displayContent
                        : flexRender(displayContent, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row: any) => (
                <TableRow
                  className="border-b border-neutral-200 dark:border-neutral-800"
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell: any) => (
                    <TableCell
                      className={`px-6 py-4 whitespace-normal break-words dark:text-white font-medium ${
                        cell.column.id === "user_count" ||
                        cell.column.id === "progress" ||
                        cell.column.id === "Action" ||
                        cell.column.id === "turnover_percentage" ||
                        cell.column.id === "employee_count" ||
                        cell.column.id === "city" ||
                        cell.column.id === "country" ||
                        cell.column.id === "mandatory" ||
                        cell.column.id === "Details"
                          ? "text-center"
                          : "text-left"
                      }`}
                      key={cell.id}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
