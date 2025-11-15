"use client";

import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Trash2,
  Copy,
  Video,
  FileText,
  Search,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import { CalendarEvent } from "@/generated/prisma";
import { deleteCalendarEvent } from "@/actions/calendar";
import { Button } from "./ui/button";
import { UpdateEventButton } from "./buttons";
import { CalendarEventSchedule } from "@/features/calendarEvent/types";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useMemo, useState } from "react";
import { Badge } from "./ui/badge";

interface CalendarEventsListProps {
  calendarEvents: CalendarEvent[];
  onDelete: (id: string) => void;
  onSave: (eventId: string, updatedData: CalendarEventSchedule) => void;
}

export function CalendarEventList({
  calendarEvents,
  onDelete,
  onSave,
}: CalendarEventsListProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = useMemo(() => {
    const sorted = [...calendarEvents].sort(
      (a, b) => b.startDate.getTime() - a.startDate.getTime(),
    );

    if (!searchTerm.trim()) return sorted;

    const lower = searchTerm.toLowerCase();
    return sorted.filter(
      (event) =>
        event.title?.toLowerCase().includes(lower) ||
        event.description?.toLowerCase().includes(lower) ||
        event.location?.toLowerCase().includes(lower) ||
        event.attendees.some((a) => a.toLowerCase().includes(lower)),
    );
  }, [calendarEvents, searchTerm]);

  const noResults = filteredEvents.length === 0;

  return (
    <div className="space-y-5">
      <div className="mb-4 w-full max-w-xl">
        <div className="relative">
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {noResults ? (
        <div className="text-center text-muted-foreground py-8">
          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">No matching meetings found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onDelete={onDelete}
              onSave={onSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  onDelete,
  onSave,
}: {
  event: CalendarEvent;
  onDelete: (id: string) => void;
  onSave: (eventId: string, updatedData: CalendarEventSchedule) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const formattedStartDate = format(event.startDate, "EEEE, MMMM d, yyyy");
  const formattedEndDate = format(event.endDate, "EEEE, MMMM d, yyyy");
  const isSameDay = formattedStartDate === formattedEndDate;

  const handleDelete = async () => {
    try {
      await deleteCalendarEvent(event.id, event.googleEventId || undefined);
      onDelete(event.id);
      setDialogOpen(false);
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  const handleCopyLink = async () => {
    if (!event.googleMeetLink) return;
    try {
      await navigator.clipboard.writeText(event.googleMeetLink);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow p-5 relative">
      <div className="absolute top-5 right-5 flex items-center gap-2">
        {/* Edit (existing button) */}
        <UpdateEventButton eventData={event} onSave={onSave} />

        {/* View button with dialog */}
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="hover:bg-emerald-50 cursor-pointer"
            >
              <Eye className="h-5 w-5 text-blue-600" />
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[600px] p-6">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold dark:text-white">
                {event.title}
              </DialogTitle>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              {/* Date and time */}
              <div className="flex items-center gap-2 text-sm text-white">
                <Calendar className="h-5 w-5 text-emerald-500" />
                <span>
                  {isSameDay
                    ? `${formattedStartDate} • ${event.startTime} - ${event.endTime}`
                    : `${formattedStartDate} ${event.startTime} - ${formattedEndDate} ${event.endTime}`}
                </span>
              </div>

              {/* Location */}
              {event.location && (
                <div className="flex items-center gap-2 text-sm text-white">
                  <MapPin className="h-5 w-5 text-emerald-500" />
                  <span>{event.location}</span>
                </div>
              )}

              {/* Description */}
              {event.description && (
                <div className="flex items-center gap-2 mt-3">
                  <FileText className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <div className="flex-1 text-sm text-muted-foreground bg-muted/60 p-3 rounded-lg font-medium">
                    <p className="whitespace-pre-line">{event.description}</p>
                  </div>
                </div>
              )}

              {/* Attendees (icon + emails on same line) */}
              {event.attendees.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-500" />
                  {event.attendees.map((attendee, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="bg-emerald-50 dark:bg-black px-3 py-1 text-sm font-medium"
                    >
                      {attendee}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Meet link */}
              {event.googleMeetLink && (
                <div className="flex items-center gap-2 mt-3">
                  <Video className="h-5 w-5 text-emerald-500 flex-shrink-0" />

                  <div className="flex items-center justify-between flex-1 p-2 bg-muted/60 rounded-lg">
                    <a
                      href={event.googleMeetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground font-medium truncate max-w-[calc(100%-60px)]"
                      title={event.googleMeetLink}
                    >
                      {event.googleMeetLink}
                    </a>
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-2 flex-shrink-0 p-2 cursor-pointer"
                      onClick={handleCopyLink}
                    >
                      <Copy className="h-5 w-5 text-emerald-500" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete (existing button) */}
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
                Delete Event
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 text-center dark:text-white text-base">
              Are you sure you want to delete the event:
              <span className="block mt-2 font-bold text-lg text-red-600">
                {event.title} ?
              </span>
            </div>
            <DialogFooter className="flex justify-center gap-4 mt-6">
              <DialogClose asChild>
                <Button variant="outline" className="px-6 py-2 cursor-pointer">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                variant="destructive"
                className="px-6 py-2 cursor-pointer"
                onClick={handleDelete}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-5">
        <h3 className="text-2xl font-semibold">{event.title}</h3>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 flex-shrink-0 text-emerald-500" />
            <div className="text-sm font-medium">
              {isSameDay ? (
                <span>
                  {formattedStartDate} • {event.startTime} - {event.endTime}
                </span>
              ) : (
                <span>
                  {formattedStartDate} {event.startTime} - {formattedEndDate}
                  {event.endTime}
                </span>
              )}
            </div>
          </div>
        </div>

        {event.attendees.length > 0 && (
          <div className="flex items-start gap-2">
            <Users className="h-5 w-5 flex-shrink-0 mt-1 text-emerald-500" />
            <div className="text-sm text-muted-foreground flex flex-wrap gap-1">
              {event.attendees.map((attendee, idx) => (
                <span
                  key={idx}
                  className="font-medium px-3 py-2 bg-emerald-50 rounded-2xl text-foreground/80 text-xs dark:bg-black"
                >
                  {attendee}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
