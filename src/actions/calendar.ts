"use server";

import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";
import { CalendarEventSchedule } from "@/features/calendarEvent/types";
import { prisma } from "@/prisma";
import { auth } from "../../auth";
import { toGoogleEventRequestBody } from "@/features/calendarEvent/utils";
import { CalendarEvent } from "@/generated/prisma";

export const getCalendarEvents = async (userId: string) => {
  const dbEvents = await prisma.calendarEvent.findMany({
    where: { userId },
    orderBy: { startDate: "asc" },
  });

  const googleEvents = await getGoogleCalendarEvents();

  const googleEventMap = new Map(
    googleEvents.map((e: any) => [e.id, e.organizer]),
  );

  const enrichedEvents = dbEvents.map((event) => ({
    ...event,
    organizer: googleEventMap.get(event.googleEventId) || null,
  }));

  return enrichedEvents;
};

export const scheduleGoogleCalendarEvent = async (
  eventDetails: CalendarEventSchedule,
) => {
  const session = await auth();
  const accessToken = session?.accessToken as string;

  if (!accessToken) throw new Error("No access token found in session");

  const OAuth = new OAuth2Client();
  OAuth.setCredentials({
    access_token: accessToken,
  });
  const calendar = google.calendar({ version: "v3", auth: OAuth });

  const requestBody = toGoogleEventRequestBody(eventDetails);

  try {
    const response = await calendar.events.insert({
      calendarId: "primary",
      requestBody,
      sendUpdates: "all",
      sendNotifications: true,
      conferenceDataVersion: 1,
    });

    return response.data;
  } catch (error) {
    console.error("Error scheduling event:", error);
    throw new Error("Failed to schedule event");
  }
};

export const createCalendarEvent = async (eventDetails: CalendarEvent) =>
  prisma.calendarEvent.create({
    data: eventDetails,
  });

export const deleteCalendarEvent = async (
  eventId: string,
  googleEventId?: string,
) => {
  const session = await auth();
  const accessToken = session?.accessToken;

  if (!accessToken) throw new Error("Unauthorized");

  // Delete from Prisma
  await prisma.calendarEvent.delete({
    where: { id: eventId },
  });

  // Delete from Google Calendar
  if (googleEventId) {
    const OAuth = new OAuth2Client();
    OAuth.setCredentials({ access_token: accessToken });
    const calendar = google.calendar({ version: "v3", auth: OAuth });

    await calendar.events.delete({
      calendarId: "primary",
      eventId: googleEventId,
    });
  }

  return { success: true };
};

export const getGoogleCalendarEvents = async () => {
  const session = await auth();
  const accessToken = session?.accessToken as string;

  if (!accessToken) throw new Error("No access token found in session");

  const OAuth = new OAuth2Client();
  OAuth.setCredentials({ access_token: accessToken });
  const calendar = google.calendar({ version: "v3", auth: OAuth });

  try {
    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin: new Date("2000-01-01").toISOString(),
      maxResults: 50,
      singleEvents: true,
      orderBy: "startTime",
      timeZone: "Asia/Kolkata",
      conferenceDataVersion: 1,
    });

    const events = response.data.items || [];

    return events.map((event: any) => {
      const meetLink = event.conferenceData?.entryPoints?.find(
        (e: any) => e.entryPointType === "video",
      )?.uri;

      return {
        id: event.id,
        summary: event.summary || "No title",
        start:
          event.start?.dateTime ||
          event.start?.date ||
          new Date().toISOString(),
        end: event.end?.dateTime || event.end?.date || new Date().toISOString(),
        description: event.description || "",
        location: event.location || "",
        htmlLink: event.htmlLink || "",
        googleMeetLink: meetLink || "",
        attendees: event.attendees || [],
        organizer: event.organizer || null,
      };
    });
  } catch (error) {
    console.error("Error fetching Google Calendar events:", error);
    return [];
  }
};

//update
export const updateGoogleCalendarEvent = async (
  googleEventId: string,
  eventDetails: CalendarEventSchedule,
) => {
  const session = await auth();
  const accessToken = session?.accessToken as string;

  if (!accessToken) throw new Error("No access token found in session");

  const OAuth = new OAuth2Client();
  OAuth.setCredentials({ access_token: accessToken });
  const calendar = google.calendar({ version: "v3", auth: OAuth });

  const requestBody = toGoogleEventRequestBody(eventDetails);

  try {
    const response = await calendar.events.update({
      calendarId: "primary",
      eventId: googleEventId,
      requestBody,
      sendUpdates: "all",
      sendNotifications: true,
      conferenceDataVersion: 1,
    });

    return response.data;
  } catch (error) {
    console.error("Error updating Google event:", error);
    throw new Error("Failed to update Google Calendar event");
  }
};

//update
export const updateCalendarEvent = async (
  eventId: string,
  eventDetails: Partial<CalendarEventSchedule>,
) => {
  try {
    const updatedEvent = await prisma.calendarEvent.update({
      where: { id: eventId },
      data: eventDetails,
    });

    return updatedEvent;
  } catch (error) {
    console.error("Error updating event in DB:", error);
    throw new Error("Failed to update calendar event in database");
  }
};
