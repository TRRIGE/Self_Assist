"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { CalendarEventCard } from "./calendar-event-card";
import { CalendarEventSchedule } from "@/features/calendarEvent/types";
import { ReminderSchedule } from "@/features/reminder/type";
import { ReminderDraftCard } from "./reminder-draft-card";
import { EmailDraft as EmailDraftType } from "@/features/email/types";
import { EmailDraft } from "./email-draft";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UpdateEventCard } from "./updateEventCard";

type CalendarEventCardProps = {
  onSave?: (eventData: CalendarEventSchedule) => void;
};

export function AddEventButton({ onSave }: CalendarEventCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="mt-5 bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2">
          Add Event
        </div>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Add Event</DialogTitle>
          <DialogDescription>
            Add Calendar Event Function Description
          </DialogDescription>
        </DialogHeader>

        <CalendarEventCard onSave={onSave} open={open} setOpen={setOpen} />
      </DialogContent>
    </Dialog>
  );
}

type UpdateEventButtonProps = {
  eventData: CalendarEventSchedule;
  onSave: (eventId: string, updatedData: CalendarEventSchedule) => void;
};

export function UpdateEventButton({
  eventData,
  onSave,
}: UpdateEventButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="hover:bg-green-50 cursor-pointer"
        >
          <Pencil className="h-4 w-4 text-green-500" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Update Event</DialogTitle>
          <DialogDescription>
            Update Calendar Event Function Description
          </DialogDescription>
        </DialogHeader>

        <UpdateEventCard
          onSave={onSave}
          open={open}
          setOpen={setOpen}
          defaultValues={eventData}
        />
      </DialogContent>
    </Dialog>
  );
}

type ReminderDraftCardProps = {
  onSave: (data: ReminderSchedule) => void;
};

export function AddReminderButton({ onSave }: ReminderDraftCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="mt-5 bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2">
          Add Reminder
        </div>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Add Reminder</DialogTitle>
          <DialogDescription>
            Add Reminder Function Description
          </DialogDescription>
        </DialogHeader>

        <ReminderDraftCard onSave={onSave} open={open} setOpen={setOpen} />
      </DialogContent>
    </Dialog>
  );
}

interface EmailDraftProps {
  onSend: (emailDraft: EmailDraftType) => void;
}

export function AddEmailButton({ onSend }: EmailDraftProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="mt-5 bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2">
          Send Gmail
        </div>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] sm:max-w-[768px] w-full overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Send Gmail</DialogTitle>
          <DialogDescription>Send Gmail Function Description</DialogDescription>
        </DialogHeader>

        <EmailDraft onSend={onSend} open={open} setOpen={setOpen} />
      </DialogContent>
    </Dialog>
  );
}
