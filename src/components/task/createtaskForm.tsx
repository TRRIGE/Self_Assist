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
import { createTask } from "@/actions/task";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const wait = () => new Promise((resolve) => setTimeout(resolve, 100));

const taskSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().optional(),
    startDate: z.string().min(1, "Start date is required"),
    dueDate: z.string().min(1, "End date is required"),
    category: z.string().min(1, "Category is required"),
    assignTo: z.enum(["self", "other"]),
    assigneeEmail: z
      .string()
      .email("Enter a valid email address")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => new Date(data.dueDate) >= new Date(data.startDate), {
    message: "End date cannot be before start date",
    path: ["dueDate"],
  })
  .refine(
    (data) =>
      data.assignTo === "self" ||
      (data.assigneeEmail && data.assigneeEmail.trim() !== ""),
    {
      message: "Assignee email is required when assigning to others",
      path: ["assigneeEmail"],
    },
  );

type TaskFormData = z.infer<typeof taskSchema>;

interface CreateTaskFormProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  users: any;
}

export function CreateTaskForm({
  open,
  setOpen,
  users,
}: CreateTaskFormProps) {
  const [loading, setLoading] = useState(false);

  function closeDialog() {
    wait().then(() => setOpen(false));
  }

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      startDate: "",
      dueDate: "",
      category: "",
      assignTo: "self",
      assigneeEmail: "",
    },
  });

  const onSubmit = async (data: TaskFormData) => {
    try {
      setLoading(true);

      await createTask({
        title: data.title,
        description: data.description,
        startDate: data.startDate,
        dueDate: data.dueDate,
        category: data.category,
        assignTo: data.assignTo,
        assigneeEmail: data.assigneeEmail,
      });

      closeDialog();
    } catch (error) {
      console.error("Failed to create task:", error);
    } finally {
      setLoading(false);
    }
  };

  const assignTo = form.watch("assignTo");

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

        <FormField
          control={form.control}
          name="assignTo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assign To</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select assignee">
                    {field.value === "self" ? "Self" : "Others"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="self">Self</SelectItem>
                  <SelectItem value="other">Others</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {assignTo === "other" && (
          <FormField
            control={form.control}
            name="assigneeEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To User</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value)}
                  value={field.value || ""}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.length > 0 ? (
                      users.map((user: any) => (
                        <SelectItem key={user.id} value={user.email}>
                          {user.name || user.email}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-users" disabled>
                        No other users available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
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
              <FormControl>
                <Select
                  onValueChange={(value: string) => field.onChange(value)}
                  value={field.value || ""}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Category">
                      {field.value || "Select Category"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Work">Work</SelectItem>
                    <SelectItem value="Personal">Personal</SelectItem>
                    <SelectItem value="Study">Study</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-emerald-500 to-green-500 text-white w-full text-lg cursor-pointer"
        >
          {loading ? "Creating..." : "Create Task"}
        </Button>
      </form>
    </Form>
  );
}
