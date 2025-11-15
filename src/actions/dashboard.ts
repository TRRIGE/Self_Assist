"use server";

import { prisma } from "@/prisma";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  getWeek,
  format,
} from "date-fns";

export async function getDashboardCounts(userId: string) {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const [eventCount, reminderCount, emailCount] = await Promise.all([
    prisma.calendarEvent.count({
      where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.reminder.count({
      where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.email.count({
      where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    }),
  ]);

  const [weekEvents, weekReminders, weekEmails] = await Promise.all([
    prisma.calendarEvent.count({
      where: { userId, createdAt: { gte: weekStart, lte: weekEnd } },
    }),
    prisma.reminder.count({
      where: { userId, createdAt: { gte: weekStart, lte: weekEnd } },
    }),
    prisma.email.count({
      where: { userId, createdAt: { gte: weekStart, lte: weekEnd } },
    }),
  ]);

  const eventsRaw = await prisma.calendarEvent.findMany({
    where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    select: { createdAt: true },
  });

  const remindersRaw = await prisma.reminder.findMany({
    where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    select: { createdAt: true },
  });

  const emailsRaw = await prisma.email.findMany({
    where: { userId, createdAt: { gte: monthStart, lte: monthEnd } },
    select: { createdAt: true },
  });

  const groupByWeek = (data: { createdAt: Date }[]) => {
    const grouped: Record<string, number> = {};
    data.forEach((item) => {
      const week = `Week ${getWeek(item.createdAt)}`;
      grouped[week] = (grouped[week] || 0) + 1;
    });
    return Object.entries(grouped).map(([week, count]) => ({ week, count }));
  };

  const eventsByWeek = groupByWeek(eventsRaw);
  const remindersByWeek = groupByWeek(remindersRaw);
  const emailsByWeek = groupByWeek(emailsRaw);

  const groupByDay = (data: { createdAt: Date }[]) => {
    const grouped: Record<string, number> = {};
    data.forEach((item) => {
      const day = format(item.createdAt, "yyyy-MM-dd");
      grouped[day] = (grouped[day] || 0) + 1;
    });
    return Object.entries(grouped).map(([date, count]) => ({ date, count }));
  };

  const eventsByDay = groupByDay(eventsRaw);
  const remindersByDay = groupByDay(remindersRaw);
  const emailsByDay = groupByDay(emailsRaw);

  return {
    eventCount,
    reminderCount,
    emailCount,
    weeklySummary: `E: ${weekEvents} | R: ${weekReminders} | M: ${weekEmails}`,
    charts: {
      monthlyTrends: {
        eventsByWeek,
        remindersByWeek,
        emailsByWeek,
        eventsByDay,
        remindersByDay,
        emailsByDay,
      },
      eventTimeDistribution: [],
    },
  };
}
