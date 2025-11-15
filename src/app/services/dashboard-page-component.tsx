"use client";

import { useEffect, useRef, useState } from "react";
import { createId } from "@paralleldrive/cuid2";
import { EmailDraft as EmailDraftType } from "@/features/email/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, Logs, Mail, Sparkles } from "lucide-react";
import {
  CalendarEvent,
  Email,
  Message,
  Reminder,
  User,
} from "@/generated/prisma";
import { ChatMessage } from "@/components/chat-message";
import { CalendarEventSchedule } from "@/features/calendarEvent/types";
import { generateEventScheduledResponse } from "@/features/calendarEvent/utils";
import { createMessageForCurrentUser } from "@/features/messages/messages-helpers.server";
import {
  createCalendarEvent,
  scheduleGoogleCalendarEvent,
  updateCalendarEvent,
  updateGoogleCalendarEvent,
} from "@/actions/calendar";
import { CalendarEventList } from "@/components/calendar-event-list";
import { EmailList } from "@/components/email-list";
import { createEmail, sendEmailUsingGmail } from "@/actions/emails";
import { ReminderCard } from "@/components/reminder-card";
import { ReminderSchedule } from "@/features/reminder/type";
import { createReminder, scheduleReminder } from "@/actions/reminder";
import { parseISO, format } from "date-fns";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import {
  AddEmailButton,
  AddEventButton,
  AddReminderButton,
} from "@/components/buttons";

const DashboardPageComponent = ({
  messages,
  calendarEvents,
  user,
  emails,
  reminders,
}: {
  messages: Message[];
  calendarEvents: CalendarEvent[];
  user: User;
  emails: Email[];
  reminders: Reminder[];
}) => {
  const [activeTab, setActiveTab] = useState("calendar");
  const [localMessages, setLocalMessages] = useState<Message[]>(messages);

  const [initialEvents, setInitialEvents] =
    useState<CalendarEvent[]>(calendarEvents);
  const [initialReminders, setInitialReminders] =
    useState<Reminder[]>(reminders);
  const [initialEmails, setInitialEmails] = useState<Email[]>(emails);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [localMessages]);

  const formatTime = (timeString: string) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const date = new Date();
    date.setHours(Number(hours));
    date.setMinutes(Number(minutes));
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const onSaveCalendarEvent = async (eventData: CalendarEventSchedule) => {
    const optimisticId = createId();
    const attendees = Array.from(new Set([...eventData.attendees, user.email]));

    // Optional: show assistant message in chat
    setLocalMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        id: optimisticId,
        userId: user.id,
        content: generateEventScheduledResponse(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    try {
      // Schedule in Google Calendar
      const googleEvent = await scheduleGoogleCalendarEvent({
        ...eventData,
        attendees,
      });

      // Create event in DB
      const newEvent = await createCalendarEvent({
        ...eventData,
        startTime: formatTime(eventData.startTime),
        endTime: formatTime(eventData.endTime),
        userId: user.id,
        attendees,
        id: createId(),
        startDate: new Date(eventData.startDate),
        endDate: new Date(eventData.endDate),
        createdAt: new Date(),
        updatedAt: new Date(),
        description: eventData.description ?? null,
        googleEventId: googleEvent.id ?? null,
        googleMeetLink: googleEvent.hangoutLink ?? null,
      });

      // Update assistant chat message
      await createMessageForCurrentUser({
        role: "assistant",
        message: generateEventScheduledResponse(),
      });

      // Update local state so UI reflects the new event immediately
      setInitialEvents((prev) => [...prev, newEvent]);
    } catch (error) {
      console.error("Failed to save calendar event:", error);

      setLocalMessages((prev) =>
        prev.map((msg) =>
          msg.id === optimisticId && msg.role === "assistant"
            ? {
                ...msg,
                content:
                  "Something went wrong while scheduling your event. Please try again.",
              }
            : msg,
        ),
      );
    }
  };

  const onUpdateCalendarEvent = async (
    eventId: string,
    updatedData: CalendarEventSchedule,
  ) => {
    const optimisticId = createId();
    const attendees = Array.from(
      new Set([...updatedData.attendees, user.email]),
    );

    setLocalMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        id: optimisticId,
        userId: user.id,
        content: `Updating event "${updatedData.title}"...`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    try {
      let googleEventId = updatedData.googleEventId ?? null;
      if (googleEventId) {
        await updateGoogleCalendarEvent(googleEventId, {
          ...updatedData,
          attendees,
        });
      }

      const updatedEvent = await updateCalendarEvent(eventId, {
        title: updatedData.title,
        location: updatedData.location,
        description: updatedData.description ?? null,
        startDate: new Date(updatedData.startDate),
        endDate: new Date(updatedData.endDate),
        startTime: formatTime(updatedData.startTime),
        endTime: formatTime(updatedData.endTime),
        attendees: attendees.filter(Boolean),
        googleEventId: updatedData.googleEventId ?? null,
        googleMeetLink: updatedData.googleMeetLink ?? null,
      });

      setInitialEvents((prev) =>
        prev.map((event) => (event.id === eventId ? updatedEvent : event)),
      );

      await createMessageForCurrentUser({
        role: "assistant",
        message: `Event "${updatedData.title}" updated successfully!`,
      });
    } catch (error) {
      console.error("Failed to update calendar event:", error);

      setLocalMessages((prev) =>
        prev.map((msg) =>
          msg.id === optimisticId && msg.role === "assistant"
            ? {
                ...msg,
                content:
                  "Something went wrong while updating your event. Please try again.",
              }
            : msg,
        ),
      );
    }
  };

  const onSaveReminder = async (reminderData: ReminderSchedule) => {
    const optimisticId = createId();

    const formattedStartDate = format(
      parseISO(reminderData.start),
      "MM.dd.yyyy",
    );
    const formattedEndDate = format(parseISO(reminderData.end), "MM.dd.yyyy");
    const formattedStartTime = format(parseISO(reminderData.start), "h:mm a");
    const formattedEndTime = format(parseISO(reminderData.end), "h:mm a");

    const formattedMessage = `Reminder set for ${reminderData.summary} which is going to be played from ${formattedStartDate} - ${formattedEndDate}, ${formattedStartTime} – ${formattedEndTime}`;

    setLocalMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        id: optimisticId,
        userId: user.id,
        content: formattedMessage,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    try {
      const googleEvent = await scheduleReminder(reminderData);

      const newReminder = await createReminder({
        ...reminderData,
        start: parseISO(reminderData.start),
        end: parseISO(reminderData.end),
        userId: user.id,
        id: createId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        googleEventId: googleEvent.id ?? null,
      });

      await createMessageForCurrentUser({
        role: "assistant",
        message: formattedMessage,
      });

      setInitialReminders((prev) => [...prev, newReminder]);
    } catch (error) {
      console.error("Failed to save reminder:", error);
      setLocalMessages((prev) =>
        prev.map((msg) =>
          msg.id === optimisticId && msg.role === "assistant"
            ? {
                ...msg,
                content:
                  "Something went wrong while saving your reminder. Please try again.",
              }
            : msg,
        ),
      );
    }
  };

  const onSendEmail = async (
    emailDraft: EmailDraftType & { attachments: string[] },
  ) => {
    const optimisticId = createId();

    setLocalMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        id: optimisticId,
        userId: user.id,
        content: `Email sent to ${emailDraft.to} with subject "${emailDraft.subject}"`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    try {
      // Save email in DB with attachments
      const newEmail = await createEmail({
        ...emailDraft,
        userId: user.id,
        id: createId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Send email with attachments
      await Promise.all([
        createMessageForCurrentUser({
          role: "assistant",
          message: `Email sent to ${emailDraft.to} with subject "${emailDraft.subject}"`,
        }),
        sendEmailUsingGmail(emailDraft),
      ]);

      setInitialEmails((prev) => [...prev, newEmail]);
    } catch (error) {
      console.error("Failed to send email:", error);

      setLocalMessages((prev) =>
        prev.map((msg) =>
          msg.id === optimisticId && msg.role === "assistant"
            ? {
                ...msg,
                content:
                  "Something went wrong while sending your email. Please try again.",
              }
            : msg,
        ),
      );
    }
  };

  const handleDeleteEvent = (id: string) => {
    setInitialEvents(calendarEvents.filter((r) => r.id !== id));
  };

  const handleDeleteReminder = (id: string) => {
    setInitialReminders(reminders.filter((r) => r.id !== id));
  };

  const handleDeleteEmail = (id: string) => {
    setInitialEmails(emails.filter((r) => r.id !== id));
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <DashboardSidebar />

      <div className="flex flex-col w-full flex-1 overflow-hidden">
        <DashboardHeader userName={user?.name ?? "Guest"} />
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <TabsList
            className="sticky top-14 z-10 w-full 
    bg-gradient-to-r from-emerald-50 to-green-50 
    dark:from-emerald-800 dark:to-green-800 
    border-b border-emerald-200/60 dark:border-emerald-700 
    h-12 p-2 rounded"
          >
            {["calendar", "reminders", "gmail", "chat"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="flex items-center gap-2
        text-black dark:text-white       
        data-[state=active]:bg-emerald-500 
        data-[state=active]:text-white 
        dark:data-[state=active]:bg-emerald-500 
        dark:data-[state=active]:text-white
        transition-all duration-300 
        data-[state=active]:shadow-lg 
        cursor-pointer"
              >
                {
                  {
                    calendar: (
                      <>
                        <Calendar className="size-4" /> Calendar Events
                      </>
                    ),
                    reminders: (
                      <>
                        <Clock className="size-4" /> Reminders
                      </>
                    ),
                    gmail: (
                      <>
                        <Mail className="size-4" /> Gmail
                      </>
                    ),
                    chat: (
                      <>
                        <Logs className="size-4" /> Logs
                      </>
                    ),
                  }[tab]
                }
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex-1 overflow-y-auto px-4 pb-4 mt-15 mb-5">
            <TabsContent value="calendar" className="space-y-4">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
                  Calendar Events
                </h3>
                <AddEventButton onSave={onSaveCalendarEvent} />
              </div>
              <CalendarEventList
                calendarEvents={initialEvents}
                onDelete={handleDeleteEvent}
                onSave={onUpdateCalendarEvent}
              />
            </TabsContent>
            <TabsContent value="reminders" className="space-y-4">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
                  Reminders
                </h3>
                <AddReminderButton onSave={onSaveReminder} />
              </div>
              <ReminderCard
                reminders={initialReminders}
                onDelete={handleDeleteReminder}
              />
            </TabsContent>
            <TabsContent value="gmail" className="space-y-4">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
                  Gmails
                </h3>
                <AddEmailButton onSend={onSendEmail} />
              </div>
              <EmailList emails={initialEmails} onDelete={handleDeleteEmail} />
            </TabsContent>
            <TabsContent value="chat" className="space-y-4">
              <div className="flex-1 space-y-4 pb-4">
                {localMessages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            </TabsContent>
          </div>
        </Tabs>
        <div className="bottom-0 bg-white dark:bg-background p-3 border-t">
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-3 font-semibold">
              <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg flex items-center justify-center shadow-lg">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="truncate font-semibold text-lg">
                Self Assist
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPageComponent;
