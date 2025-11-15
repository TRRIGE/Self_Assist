"use client";

import { useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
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
import { CalendarEventSchedule } from "@/features/calendarEvent/types";

const wait = () => new Promise((resolve) => setTimeout(resolve, 100));

const calendarEventSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    location: z.string().min(1, "Location is required."),
    description: z.string().optional(),
    startDate: z.string().min(1, "Start date is required."),
    startTime: z.string().min(1, "Start time is required."),
    endDate: z.string().min(1, "End date is required."),
    endTime: z.string().min(1, "End time is required."),
    attendees: z
      .array(
        z
          .string()
          .min(1, "Email is required.")
          .email("Please enter a valid email address."),
      )
      .min(1, "At least one attendee is required."),
  })
  .superRefine((data, ctx) => {
    const normalized = data.attendees.map((e) => e.toLowerCase().trim());
    const duplicates = normalized.filter(
      (email, index) => normalized.indexOf(email) !== index,
    );

    if (duplicates.length > 0) {
      duplicates.forEach((dup) => {
        const dupIndex = normalized.indexOf(dup);
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["attendees", dupIndex],
          message: "Duplicate attendee email.",
        });
      });
    }

    if (data.startDate && data.endDate) {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      if (end < start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "End date cannot be before start date.",
        });
      }
    }
  });

type CalendarEventFormData = z.infer<typeof calendarEventSchema>;

type CalendarEventCardProps = {
  onSave?: (eventData: CalendarEventSchedule) => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function CalendarEventCard({
  onSave,
  open,
  setOpen,
}: CalendarEventCardProps) {
  const [loading, setLoading] = useState(false);

  function closeDialog() {
    wait().then(() => setOpen(false));
  }

  const form = useForm<CalendarEventFormData>({
    resolver: zodResolver(calendarEventSchema),
    defaultValues: {
      title: "",
      location: "",
      description: "",
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      attendees: [""],
    },
  });

  const { control, handleSubmit, watch, setValue } = form;
  const attendees = watch("attendees");

  const addAttendee = () => setValue("attendees", [...attendees, ""]);
  const removeAttendee = (index: number) => {
    const updated = attendees.filter((_, i) => i !== index);
    setValue("attendees", updated);
  };

  const onSubmit = async (data: CalendarEventFormData) => {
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
        className="space-y-6 w-full max-w-2xl mx-auto"
      >
        {/* Title */}
        <FormField
          control={control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Event title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="Event location" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Event description"
                  {...field}
                  className="resize-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Date and Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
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
            control={control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name="endDate"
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
            control={control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Attendees */}
        <FormField
          control={control}
          name="attendees"
          render={() => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Attendees</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addAttendee}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Attendee
                </Button>
              </div>

              <div className="space-y-2 mt-2">
                {attendees.map((attendee, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <FormField
                      control={control}
                      name={`attendees.${index}`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Email address"
                              {...field}
                              value={attendee}
                              onChange={(e) => {
                                const updated = [...attendees];
                                updated[index] = e.target.value
                                  .toLowerCase()
                                  .trim();
                                setValue("attendees", updated, {
                                  shouldValidate: true,
                                });
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {attendees.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAttendee(index)}
                        className="h-10 w-10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {form.formState.errors.attendees?.message && (
                <p className="text-sm text-red-500 mt-2">
                  {form.formState.errors.attendees.message as string}
                </p>
              )}
            </FormItem>
          )}
        />

        <div className="flex justify-end mt-4">
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-emerald-500 to-green-500 text-white w-full text-lg cursor-pointer"
          >
            {loading ? "Creating..." : "Create Event"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
