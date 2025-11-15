"use server";

import { prisma } from "@/prisma";
import { revalidatePath } from "next/cache";
import { OAuth2Client } from "google-auth-library";
import { scheduleReminder, taskScheduleReminder } from "./reminder";
import { auth } from "../../auth";
import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import { google } from "googleapis";
import { getFreshAccessToken } from "./auth";

export interface TaskInput {
  title: string;
  description?: string;
  startDate: string;
  dueDate: string;
  category: string;
  assignTo: "self" | "other";
  assigneeEmail?: string;
}

export const getTasks = async (userId: any) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return tasks;
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    throw new Error("Unable to fetch tasks");
  }
};

export const createTask = async (task: TaskInput) => {
  const session = await auth();
  const currentUser = session ? await getCurrentUser(session) : null;
  if (!currentUser?.email) throw new Error("User not logged in");

  const assignedEmail =
    task.assignTo === "self" ? currentUser.email : task.assigneeEmail;

  if (!assignedEmail) throw new Error("Assignee email is required");

  const start = new Date(task.startDate);
  const due = new Date(task.dueDate);

  const account = await prisma.account.findFirst({
    where: {
      user: { email: assignedEmail },
      provider: "google",
    },
    select: { access_token: true, refresh_token: true },
  });

  if (!account?.refresh_token) {
    console.warn(`No refresh token found for ${assignedEmail}`);
  }

  const taskData = await prisma.task.create({
    data: {
      title: task.title,
      description: task.description ?? "",
      startDate: start,
      dueDate: due,
      category: task.category,
      userId: currentUser.id,
      status: "pending",
      userEmail: assignedEmail,
      assigned_to: task.assignTo,
    },
  });

  let googleEventId: string | null = null;

  if (account?.refresh_token) {
    try {
      const eventData = await taskScheduleReminder({
        summary: `Task: ${task.title}`,
        description: task.description ?? "",
        start: start.toISOString(),
        end: due.toISOString(),
        refreshToken: account.refresh_token,
      });

      googleEventId = eventData.id || null;
    } catch (error) {
      console.error("Failed to schedule Google Calendar event:", error);
    }
  }

  await prisma.reminder.create({
    data: {
      summary: `Task: ${task.title}`,
      description: task.description ?? "",
      start,
      end: due,
      userId: currentUser.id,
      taskId: taskData.id,
      googleEventId: googleEventId,
    },
  });

  revalidatePath("/tasks");
};

export const updateTask = async (task: any) => {
  // Get logged-in user
  const session = await auth();
  const currentUser = session ? await getCurrentUser(session) : null;
  if (!currentUser?.email) throw new Error("User not logged in");

  // Determine email to assign
  const assignedEmail =
    task.assignTo === "self" ? currentUser.email : task.assigneeEmail;
  if (!assignedEmail) throw new Error("Assignee email is required");

  const start = new Date(task.startDate);
  const due = new Date(task.dueDate);

  // Update task in DB
  await prisma.task.update({
    where: { id: task.taskId },
    data: {
      title: task.title,
      description: task.description ?? "",
      startDate: start,
      dueDate: due,
      category: task.category,
      userEmail: assignedEmail,
    },
  });

  // Update or create reminder
  const reminder = await prisma.reminder.upsert({
    where: { taskId: task.taskId },
    update: {
      summary: `Task: ${task.title}`,
      description: task.description ?? "",
      start,
      end: due,
    },
    create: {
      summary: `Task: ${task.title}`,
      description: task.description ?? "",
      start,
      end: due,
      userId: currentUser.id,
      taskId: task.taskId,
    },
  });

  try {
    await scheduleReminder({
      summary: reminder.summary,
      description: reminder.description,
      start: start.toISOString(),
      end: due.toISOString(),
    });
  } catch (error) {
    console.error("Failed to schedule reminder in Google Calendar:", error);
  }

  revalidatePath("/tasks");
};

export const deleteTask = async (taskId: string) => {
  const session = await auth();
  const currentUser = session ? await getCurrentUser(session) : null;
  if (!currentUser) throw new Error("User not logged in");

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("Task not found");

  const reminder = await prisma.reminder.findFirst({ where: { taskId } });

  if (reminder?.googleEventId) {
    try {
      let accessToken: string;

      if (task.assigned_to === "self") {
        accessToken = session?.accessToken!;
      } else {
        const account = await prisma.account.findFirst({
          where: { user: { email: task.userEmail }, provider: "google" },
          select: { refresh_token: true },
        });

        if (!account?.refresh_token)
          throw new Error("No refresh token found for assigned user");

        accessToken = await getFreshAccessToken(account.refresh_token);
      }

      const oAuth2Client = new OAuth2Client();
      oAuth2Client.setCredentials({ access_token: accessToken });

      const calendar = google.calendar({ version: "v3", auth: oAuth2Client });

      await calendar.events.delete({
        calendarId: "primary",
        eventId: reminder.googleEventId,
      });
    } catch (error: any) {
      console.error(
        "Failed to delete Google Calendar event:",
        error.response?.data || error.message || error,
      );
    }
  }

  if (reminder) {
    await prisma.reminder.deleteMany({ where: { taskId } });
  }
  await prisma.task.delete({ where: { id: taskId } });

  revalidatePath("/tasks");
};

export const getAssignableUsers = async (currentUserEmail: string) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        NOT: { email: currentUserEmail },
      },
      select: {
        id: true,
        name: true,
        email: true,
        accounts: {
          select: {
            access_token: true,
          },
        },
      },
    });

    return users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      access_token: user.accounts[0]?.access_token || null,
    }));
  } catch (error) {
    console.error("Failed to fetch assignable users:", error);
    throw new Error("Unable to fetch users");
  }
};
