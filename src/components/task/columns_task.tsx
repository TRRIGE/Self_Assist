"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  ClipboardList,
  FileText,
  CalendarDays,
  Tag,
  Pencil,
  User,
  Mail,
} from "lucide-react";
import { DeleteTaskButton, UpdateTaskButton } from "./buttons";

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  startDate: Date | null;
  dueDate: Date | null;
  category?: string | null;
  status: string;
  userId: string;
  notifyByEmail?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

export const columns_task: ColumnDef<Task>[] = [
  {
    accessorKey: "title",
    header: () => (
      <div className="flex items-center gap-2">
        <ClipboardList className="h-4 w-4 text-green-500" />
        <span>Title</span>
      </div>
    ),
    cell: ({ row }) => (
      <span className="font-light">{row.getValue("title") || "NA"}</span>
    ),
  },
  {
    accessorKey: "description",
    header: () => (
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-green-500" />
        <span>Description</span>
      </div>
    ),
    cell: ({ row }) => (
      <span className="font-light">{row.getValue("description") || "NA"}</span>
    ),
  },
  {
    accessorKey: "startDate",
    header: () => (
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-green-500" />
        <span>Start Date</span>
      </div>
    ),
    cell: ({ row }) => {
      const value = row.getValue("startDate");
      return (
        <span className="font-light">
          {value
            ? new Date(value as string)
                .toLocaleDateString("en-GB")
                .replace(/\//g, ".")
            : "NA"}
        </span>
      );
    },
  },
  {
    accessorKey: "dueDate",
    header: () => (
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-green-500" />
        <span>Due Date</span>
      </div>
    ),
    cell: ({ row }) => {
      const value = row.getValue("dueDate");
      return (
        <span className="font-light">
          {value
            ? new Date(value as string)
                .toLocaleDateString("en-GB")
                .replace(/\//g, ".")
            : "NA"}
        </span>
      );
    },
  },
  {
    accessorKey: "category",
    header: () => (
      <div className="flex items-center gap-2">
        <Tag className="h-4 w-4 text-green-500" />
        <span>Category</span>
      </div>
    ),
    cell: ({ row }) => (
      <span className="font-light">{row.getValue("category") || "NA"}</span>
    ),
  },
  // {
  //   accessorKey: "status",
  //   header: ({ column }) => (
  //     <Button
  //       variant="ghost"
  //       onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //       className="flex items-center gap-2"
  //     >
  //       <ListChecks className="h-4 w-4 text-green-500" />
  //       <span>Status</span>
  //       <ArrowUpDown className="h-4 w-4 ml-1" />
  //     </Button>
  //   ),
  //   cell: ({ row }) => (
  //     <span className="font-light capitalize">{row.getValue("status")}</span>
  //   ),
  // },
  {
    accessorKey: "assigned_to",
    header: () => (
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-green-500" />
        <span>Assigned To</span>
      </div>
    ),
    cell: ({ row }) => (
      <span className="font-light">{row.getValue("assigned_to") || "NA"}</span>
    ),
  },
  {
    accessorKey: "userEmail",
    header: () => (
      <div className="flex items-center gap-2">
        <Mail className="h-4 w-4 text-green-500" />
        <span>User Email</span>
      </div>
    ),
    cell: ({ row }) => (
      <span className="font-light">{row.getValue("userEmail") || "NA"}</span>
    ),
  },
  {
    accessorKey: "actions",
    header: () => (
      <div className="flex items-center gap-2">
        <Pencil className="h-4 w-4 text-green-500" />
        <span>Actions</span>
      </div>
    ),
    cell: ({ row }) => {
      const task = row.original;
      return (
        <div className="flex items-center gap-2">
          <UpdateTaskButton taskId={task.id} taskData={task} />
          <DeleteTaskButton taskId={task.id} taskTitle={task.title} />
        </div>
      );
    },
  },
];
