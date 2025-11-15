"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Calendar, Clock, Mail, Activity } from "lucide-react";

interface DashboardChartsProps {
  counts: {
    eventCount: number;
    reminderCount: number;
    emailCount: number;
    weeklySummary: string;
    charts?: {
      monthlyTrends?: {
        eventsByWeek?: { week: string; count: number }[];
        remindersByWeek?: { week: string; count: number }[];
        emailsByWeek?: { week: string; count: number }[];
        eventsByDay?: { date: string; count: number }[];
        remindersByDay?: { date: string; count: number }[];
        emailsByDay?: { date: string; count: number }[];
      };
      eventTimeDistribution?: { timePeriod: string; count: number }[];
    };
  };
}

export default function DashboardCharts({ counts }: DashboardChartsProps) {
  const currentMonth = new Date().toLocaleString("default", { month: "long" });

  const kpis = [
    {
      title: "Calendar Events",
      description: `Meetings and calendar events created in ${currentMonth}.`,
      value: counts.eventCount,
      icon: <Calendar className="h-6 w-6 text-emerald-600 dark:text-white" />,
    },
    {
      title: "Reminders",
      description: `Reminders scheduled to keep you on track in ${currentMonth}.`,
      value: counts.reminderCount,
      icon: <Clock className="h-6 w-6 text-emerald-600 dark:text-white" />,
    },
    {
      title: "Gmails",
      description: `Emails sent during ${currentMonth}.`,
      value: counts.emailCount,
      icon: <Mail className="h-6 w-6 text-emerald-600 dark:text-white" />,
    },
    {
      title: "Weekly Summary",
      description: "Snapshot of this week’s (Events | Reminders | Emails)",
      value: counts.weeklySummary,
      icon: <Activity className="h-6 w-6 text-emerald-600 dark:text-white" />,
    },
  ];

  const barData = (() => {
    const todayISO = new Date().toISOString().split("T")[0];

    const eventsByDay = counts.charts?.monthlyTrends?.eventsByDay || [];
    const todayEvent = eventsByDay.find((e) => e.date === todayISO);

    const distribution = { Morning: 0, Afternoon: 0, Evening: 0 };

    if (todayEvent) {
      distribution.Afternoon = todayEvent.count;
    }

    return [
      { name: "Morning", Events: distribution.Morning },
      { name: "Afternoon", Events: distribution.Afternoon },
      { name: "Evening", Events: distribution.Evening },
    ];
  })();

  const allDates = Array.from(
    new Set([
      ...(counts.charts?.monthlyTrends?.eventsByDay?.map((e) => e.date) || []),
      ...(counts.charts?.monthlyTrends?.emailsByDay?.map((e) => e.date) || []),
      ...(counts.charts?.monthlyTrends?.remindersByDay?.map((r) => r.date) ||
        []),
    ]),
  ).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const recentDates = allDates.slice(-4);

  const lineData = recentDates.map((date) => {
    const eventCount =
      counts.charts?.monthlyTrends?.eventsByDay?.find((e) => e.date === date)
        ?.count ?? 0;
    const emailCount =
      counts.charts?.monthlyTrends?.emailsByDay?.find((e) => e.date === date)
        ?.count ?? 0;
    const reminderCount =
      counts.charts?.monthlyTrends?.remindersByDay?.find((r) => r.date === date)
        ?.count ?? 0;

    return {
      name: date,
      Events: eventCount,
      Emails: emailCount,
      Reminders: reminderCount,
    };
  });

  // console.log("counts.charts =", counts.charts);

  return (
    <div className="flex flex-col p-6 space-y-6 overflow-auto mt-10">
      <h2 className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300 mt-3">
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <Card key={index} className={`border`}>
            <CardHeader>
              <div className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-md font-medium text-emerald-800 dark:text-white">
                    {kpi.title}
                  </CardTitle>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                    {kpi.description}
                  </p>
                </div>
                {kpi.icon}
              </div>
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold text-emerald-900 dark:text-white">
                {kpi.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-emerald-700 dark:text-emerald-300">
              Todays Event Time Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={325}>
              <BarChart data={barData}>
                <XAxis dataKey="name" stroke="#888" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="Events" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-emerald-700 dark:text-emerald-300">
              Daily Trends ({currentMonth})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={325}>
              <BarChart data={lineData} barGap={6} barCategoryGap="20%">
                <XAxis dataKey="name" stroke="#888" />
                <YAxis />
                <Tooltip cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                <Legend />

                {/* Emails */}
                <Bar
                  dataKey="Emails"
                  fill="#F59E0B"
                  name="Emails"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />

                {/* Events */}
                <Bar
                  dataKey="Events"
                  fill="#10B981"
                  name="Events"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />

                {/* Reminders */}
                <Bar
                  dataKey="Reminders"
                  fill="#3B82F6"
                  name="Reminders"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
