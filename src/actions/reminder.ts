"use server";

import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";
import { ReminderSchedule } from "@/features/reminder/type";
import { prisma } from "@/prisma";
import { auth } from "../../auth";
import { toReminderEventBody } from "@/features/reminder/utils";
import { Reminder } from "@/generated/prisma";
import { getFreshAccessToken } from "./auth";

export const getReminders = async (userId: string) =>
  prisma.reminder.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

export const scheduleReminder = async (reminder: ReminderSchedule) => {
  const session = await auth();
  const accessToken = session?.accessToken;

  if (!accessToken) {
    throw new Error("Unauthorized");
  }

  const OAuth = new OAuth2Client();

  OAuth.setCredentials({
    access_token: accessToken,
  });

  const calendar = google.calendar({ version: "v3", auth: OAuth });

  const requestBody = toReminderEventBody(reminder);

  try {
    const { data } = await calendar.events.insert({
      calendarId: "primary",
      requestBody,
    });

    return data;
  } catch (error) {
    console.error("Error scheduling reminder:", error);
    throw new Error("Failed to schedule reminder");
  }
};

export const createReminder = async (reminder: Reminder) =>
  prisma.reminder.create({
    data: reminder,
  });

export const deleteReminder = async (
  reminderId: string,
  googleEventId?: string,
) => {
  const session = await auth();
  const accessToken = session?.accessToken;

  if (!accessToken) throw new Error("Unauthorized");

  // Delete from Supabase / Prisma
  await prisma.reminder.delete({
    where: { id: reminderId },
  });

  // Delete from Google Calendar if googleEventId exists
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

export const taskScheduleReminder = async (reminder: ReminderSchedule) => {
  if (!reminder.refreshToken) throw new Error("No refresh token provided");

  const accessToken = await getFreshAccessToken(reminder.refreshToken);

  const OAuth = new OAuth2Client();
  OAuth.setCredentials({ access_token: accessToken });

  const calendar = google.calendar({ version: "v3", auth: OAuth });
  const requestBody = {
    summary: reminder.summary,
    description: reminder.description,
    start: { dateTime: reminder.start },
    end: { dateTime: reminder.end },
  };

  try {
    const { data } = await calendar.events.insert({
      calendarId: "primary",
      requestBody,
    });

    return data;
  } catch (error) {
    console.error("Error scheduling reminder:", error);
    throw new Error("Failed to schedule reminder");
  }
};
