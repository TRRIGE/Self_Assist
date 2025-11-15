"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateTask } from "@/actions/task";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const taskSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().optional(),
    startDate: z.string().min(1, "Start date is required"),
    dueDate: z.string().min(1, "End date is required"),
    category: z.string().min(1, "Category is required"),
    assignTo: z.enum(["self", "other"]),
    assigneeEmail: z.string().email().optional(),
  })
  .refine((data) => new Date(data.dueDate) >= new Date(data.startDate), {
    message: "End date cannot be before start date",
    path: ["dueDate"],
  })
  .refine((data) => data.assignTo === "self" || !!data.assigneeEmail, {
    message: "Assignee email is required when assigning to others",
    path: ["assigneeEmail"],
  });

type TaskFormData = z.infer<typeof taskSchema>;

interface UpdateTaskFormProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  taskId: string;
  taskData: Partial<TaskFormData>;
}

export function UpdateTaskForm({
  open,
  setOpen,
  taskId,
  taskData,
}: UpdateTaskFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: taskData.title || "",
      description: taskData.description || "",
      startDate: taskData.startDate
        ? new Date(taskData.startDate).toISOString().split("T")[0]
        : "",
      dueDate: taskData.dueDate
        ? new Date(taskData.dueDate).toISOString().split("T")[0]
        : "",
      category: taskData.category || "",
      assignTo: taskData.assignTo || "self",
      assigneeEmail: taskData.assigneeEmail || "",
    },
  });

  // Auto-set email when "assignTo" is "other"
  const assignToValue = form.watch("assignTo");
  useEffect(() => {
    if (assignToValue === "other" && taskData.assigneeEmail) {
      form.setValue("assigneeEmail", taskData.assigneeEmail);
    } else if (assignToValue === "self") {
      form.setValue("assigneeEmail", "");
    }
  }, [assignToValue, taskData.assigneeEmail, form]);

  const onSubmit = async (data: TaskFormData) => {
    try {
      setLoading(true);
      await updateTask({
        taskId,
        ...data,
      });
      setOpen(false);
    } catch (error) {
      console.error("Failed to update task:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 py-2 px-1"
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter task title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter task description"
                  {...field}
                  className="resize-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="startDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Start Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>End Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Assign To dropdown */}
        <FormField
          control={form.control}
          name="assignTo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assign To</FormLabel>
              <Select
                onValueChange={(value) => field.onChange(value)}
                value={field.value}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Assignee Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="self">Self</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Conditionally show email field */}
        {assignToValue === "other" && (
          <FormField
            control={form.control}
            name="assigneeEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assignee Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter email"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Work">Work</SelectItem>
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Study">Study</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-emerald-500 to-green-500 text-white w-full text-lg cursor-pointer"
        >
          {loading ? "Updating..." : "Update Task"}
        </Button>
      </form>
    </Form>
  );
}
