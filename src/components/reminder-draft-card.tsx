"use client";

import { useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ReminderSchedule } from "@/features/reminder/type";

const wait = () => new Promise((resolve) => setTimeout(resolve, 100));

const reminderSchema = z
  .object({
    summary: z.string().min(1, "Summary is required"),
    description: z.string().optional(),
    start: z.string().min(1, "Start date/time is required"),
    end: z.string().min(1, "End date/time is required"),
  })
  .superRefine((data, ctx) => {
    if (data.start && data.end && new Date(data.start) > new Date(data.end)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: "End time must be after start time",
      });
    }
  });

type ReminderFormData = z.infer<typeof reminderSchema>;

type ReminderDraftCardProps = {
  onSave: (data: ReminderSchedule) => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function ReminderDraftCard({
  onSave,
  open,
  setOpen,
}: ReminderDraftCardProps) {
  const [loading, setLoading] = useState(false);

  function closeDialog() {
    wait().then(() => setOpen(false));
  }

  const form = useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      summary: "",
      description: "",
      start: "",
      end: "",
    },
  });

  const { control, handleSubmit, watch, setValue } = form;

  const onSubmit = async (data: ReminderFormData) => {
    try {
      setLoading(true);
      onSave?.(data);
      closeDialog();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 w-full max-w-2xl mx-auto"
      >
        <FormField
          control={control}
          name="summary"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Summary</FormLabel>
              <FormControl>
                <Input placeholder="What is this reminder about?" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Additional details"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name="start"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start</FormLabel>
                <FormControl>
                  <Input
                    type="datetime-local"
                    {...field}
                    value={watch("start").slice(0, 16)}
                    onChange={(e) =>
                      setValue("start", e.target.value, {
                        shouldValidate: true,
                      })
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="end"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End</FormLabel>
                <FormControl>
                  <Input
                    type="datetime-local"
                    {...field}
                    value={watch("end").slice(0, 16)}
                    onChange={(e) =>
                      setValue("end", e.target.value, { shouldValidate: true })
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end mt-4">
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-emerald-500 to-green-500 text-white w-full text-lg cursor-pointer"
          >
            {loading ? "Creating..." : "Create Reminder"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
