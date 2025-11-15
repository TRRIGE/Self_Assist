"use client";

import { Clock, Trash2, Search } from "lucide-react";
import { Reminder } from "@/generated/prisma";
import { Button } from "@/components/ui/button";
import { deleteReminder } from "@/actions/reminder";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useState, useMemo } from "react";

interface ReminderCardProps {
  reminders: Reminder[];
  onDelete: (id: string) => void;
}

export function ReminderCard({ reminders, onDelete }: ReminderCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredReminders = useMemo(() => {
    if (!search) return reminders;
    return reminders.filter(
      (reminder) =>
        reminder.summary.toLowerCase().includes(search.toLowerCase()) ||
        (reminder.description &&
          reminder.description.toLowerCase().includes(search.toLowerCase())),
    );
  }, [reminders, search]);

  const handleDelete = async (reminder: Reminder) => {
    try {
      await deleteReminder(reminder.id, reminder.googleEventId || undefined);
      onDelete(reminder.id);
      setDialogOpen(false);
    } catch (err) {
      console.error("Failed to delete reminder:", err);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-4 w-full max-w-xl">
        <div className="relative">
          <input
            type="text"
            placeholder="Search reminders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {filteredReminders.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No reminders found.</p>
        </div>
      ) : (
        filteredReminders.map((reminder) => (
          <div
            key={reminder.id}
            className="flex items-start justify-between gap-3 p-4 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow bg-card"
          >
            <div className="flex-1">
              <p className="font-semibold text-foreground">
                {reminder.summary}
              </p>
              <div className="flex items-center gap-1.5 text-muted-foreground mt-2 text-sm">
                <Clock className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                <span>
                  {new Date(reminder.start).toLocaleDateString()},{" "}
                  {new Date(reminder.start).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {new Date(reminder.end).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="rounded-lg p-3 bg-muted/60 mt-2">
                <p className="text-sm text-foreground/85 whitespace-pre-wrap">
                  {reminder.description}
                </p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-5 w-5 text-red-500" />
                </Button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-[450px] p-6">
                <DialogHeader>
                  <DialogTitle className="text-center text-xl font-semibold dark:text-white">
                    Delete Reminder
                  </DialogTitle>
                </DialogHeader>

                <div className="mt-2 text-center text-base dark:text-white">
                  Are you sure you want to delete the reminder:
                  <span className="block mt-2 font-bold text-lg text-red-600">
                    {reminder.summary} ?
                  </span>
                </div>

                <DialogFooter className="flex justify-center gap-4 mt-4">
                  <DialogClose asChild>
                    <Button
                      variant="outline"
                      className="px-6 py-2 cursor-pointer"
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    variant="destructive"
                    className="px-6 py-2 cursor-pointer"
                    onClick={() => handleDelete(reminder)}
                  >
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        ))
      )}
    </div>
  );
}
