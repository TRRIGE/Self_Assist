import { CalendarEventSchedule } from "./types";

export const generateEventScheduledResponse = () =>
  "The calendar event has been saved to your schedule.";

export const toGoogleEventRequestBody = (
  event: CalendarEventSchedule,
  existingEvent?: { conferenceData?: any },
) => {
  const resource: any = {
    summary: event.title,
    location: event.location,
    description: event.description,
    start: {
      dateTime: `${event.startDate}T${event.startTime}:00`,
      timeZone: "Asia/Kolkata",
    },
    end: {
      dateTime: `${event.endDate}T${event.endTime}:00`,
      timeZone: "Asia/Kolkata",
    },
    attendees: event.attendees.map((email) => ({ email })),
    reminders: {
      useDefault: false,
      overrides: [
        { method: "email", minutes: 24 * 60 },
        { method: "popup", minutes: 10 },
      ],
    },
  };

  if (!existingEvent?.conferenceData) {
    resource.conferenceData = {
      createRequest: {
        requestId: crypto.randomUUID(),
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
  }

  return resource;
};
