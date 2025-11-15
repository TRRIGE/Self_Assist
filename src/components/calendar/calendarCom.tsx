"use client";

import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  X,
  MapPin,
  Users,
  Bell,
  Mail,
  Calendar,
  FileText,
  CircleCheck,
  Copy,
  Video,
} from "lucide-react";
import { Button } from "../ui/button";

interface CalendarComProps {
  events: {
    id: string | null;
    summary: string | null;
    start: string | null;
    end: string | null;
    description: string | null;
    location: string | null;
    htmlLink: string | null;
    googleMeetLink?: string | null;
    attendees?: {
      displayName?: string;
      email?: string;
      responseStatus?: string;
    }[];
  }[];
}

export default function CalendarCom({ events }: CalendarComProps) {
  const [selectedEvent, setSelectedEvent] = useState<
    CalendarComProps["events"][0] | null
  >(null);

  const handleEventClick = (clickInfo: any) => {
    setSelectedEvent({
      ...clickInfo.event.extendedProps,
      summary: clickInfo.event.title,
      start: clickInfo.event.start?.toISOString() || null,
      end: clickInfo.event.end?.toISOString() || null,
      location:
        clickInfo.event.extendedProps.location ||
        clickInfo.event._def.extendedProps?.location ||
        "",
      attendees: clickInfo.event.extendedProps.attendees || [],
      organizer: clickInfo.event.extendedProps.organizer || null,
      googleMeetLink:
        clickInfo.event.extendedProps.googleMeetLink ||
        clickInfo.event._def.extendedProps?.googleMeetLink ||
        null,
    });
  };

  const closeModal = () => setSelectedEvent(null);

  return (
    <>
      <div className="flex-1 overflow-y-auto">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={events.map((ev) => {
            if (!ev.start || !ev.end) return ev;

            const startTime = new Date(ev.start).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            });

            const endTime = new Date(ev.end).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            });

            return {
              ...ev,
              title: `${startTime} - ${endTime}  ${ev.summary || ""}`,
            };
          })}
          height="100%"
          eventColor="#00c659"
          eventClick={handleEventClick}
        />
      </div>

      {selectedEvent && (
        <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={closeModal}
          />
          <div className="fixed z-50 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] bg-white dark:bg-background rounded-2xl border p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">
                {selectedEvent?.summary.replace(
                  /^\d{1,2}:\d{2}\s?[APMapm]{2}\s*-\s*\d{1,2}:\d{2}\s?[APMapm]{2}\s*/,
                  "",
                )}
              </h2>

              <button
                onClick={closeModal}
                className="p-1 hover:bg-gray-200 dark:hover:bg-neutral-800 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-3 text-gray-700 dark:text-gray-300">
              <Calendar className="h-5 w-5 text-emerald-500" />
              <span>
                {new Date(selectedEvent.start || "").toLocaleString()} –{" "}
                {new Date(selectedEvent.end || "").toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            {selectedEvent.location && (
              <div className="flex items-center gap-2 mb-3 text-gray-700 dark:text-gray-300">
                <MapPin className="h-5 w-5 text-blue-500" />
                <span>{selectedEvent.location}</span>
              </div>
            )}

            {selectedEvent.googleMeetLink && (
              <div className="flex items-center gap-2 mb-3">
                <Video className="h-5 w-5 text-red-500 flex-shrink-0" />
                <div className="flex items-center gap-2 p-1 bg-gray-50 dark:bg-neutral-800 rounded-full border border-gray-200 dark:border-neutral-700 flex-1">
                  <a
                    href={selectedEvent.googleMeetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dark:text-white truncate text-sm flex-1 ms-2"
                    title={selectedEvent.googleMeetLink}
                  >
                    Google Meet Link
                  </a>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-shrink-0 h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-neutral-700 cursor-pointer rounded-full"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          selectedEvent.googleMeetLink!,
                        );
                      } catch (err) {
                        console.error("Failed to copy link:", err);
                      }
                    }}
                    title="Copy meeting link"
                  >
                    <Copy className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            )}

            {selectedEvent.organizer?.email && (
              <div className="flex items-center gap-2 mb-3 text-gray-700 dark:text-gray-300">
                <Mail className="h-5 w-5 text-purple-500" />
                <span>{selectedEvent.organizer.email} (Organizer)</span>
              </div>
            )}

            {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
              <div className="flex flex-col gap-2 mb-3 text-gray-700 dark:text-gray-300">
                <div className="flex items-start gap-2">
                  <Users className="h-5 w-5 text-orange-500 mt-1" />
                  <div className="grid grid-cols-2 gap-2 flex-1">
                    {selectedEvent.attendees.map((attendee, idx) => {
                      const name =
                        attendee.displayName || attendee.email || "Unknown";
                      const initials = name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2);
                      const accepted = attendee.responseStatus === "accepted";

                      return (
                        <div
                          key={idx}
                          className="relative flex items-center gap-2 bg-gray-100 dark:bg-neutral-800 p-1 px-2 rounded-full"
                        >
                          <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-semibold">
                            {initials}
                          </div>

                          {accepted && (
                            <CircleCheck className="absolute -top-1 -right-1 h-5 w-5 text-green-500" />
                          )}

                          <span className="text-sm truncate">{name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <CircleCheck className="h-5 w-5 text-green-500" />
                  <span>
                    {
                      selectedEvent.attendees.filter(
                        (a) => a.responseStatus === "accepted",
                      ).length
                    }{" "}
                    accepted,{" "}
                    {
                      selectedEvent.attendees.filter(
                        (a) => a.responseStatus === "needsAction",
                      ).length
                    }{" "}
                    awaiting
                  </span>
                </div>
              </div>
            )}

            {selectedEvent.description && (
              <div className="flex items-start gap-2 mb-3 text-gray-700 dark:text-gray-300">
                <FileText className="h-5 w-5 text-yellow-500 mt-1" />
                <span>{selectedEvent.description}</span>
              </div>
            )}

            <div className="flex flex-col gap-1 mt-2 text-gray-700 dark:text-gray-300">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-emerald-500" />
                <span>10 minutes before</span>
                <span>1 day before, as email</span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
