import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { BreadCrumbCom } from "@/components/bredcrumb";
import { BackButton } from "@/components/bredcrumbBackButton";
import { Sparkles } from "lucide-react";
import { getGoogleCalendarEvents } from "@/actions/calendar";
import CalendarCom from "@/components/calendar/calendarCom";
import { auth } from "../../../auth";
import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import { redirect } from "next/navigation";

export default async function CalendarPage() {
  const session = await auth();
  const user = session ? await getCurrentUser(session) : null;

  if (!session || !user) {
    redirect("/auth");
  }

  const rawEvents = (await getGoogleCalendarEvents()) || [];

  const events = rawEvents.map((e: any) => ({
    id: e.id || `event-${Math.random()}`,
    summary: e.summary || "No title",
    start: e.start || new Date().toISOString(),
    end: e.end || new Date().toISOString(),
    description: e.description || "",
    location: e.location || "",
    htmlLink: e.htmlLink || "#",
    googleMeetLink: e.googleMeetLink || "",
    attendees: e.attendees || [],
    organizer: e.organizer || null,
  }));

  const breadcrumbs = [
    { href: "/dashboard", text: "Dashboard" },
    { href: "/services", text: "Services" },
    { href: "/tasks", text: "Tasks" },
  ];

  return (
    <div className="flex h-screen w-full bg-background">
      <DashboardSidebar />
      <div className="flex flex-col flex-1">
        <DashboardHeader userName={user?.name ?? "Guest"} />
        <div className="flex flex-col flex-1 p-6 mt-15">
          <div className="mb-6 p-5 flex items-center justify-between bg-white dark:bg-neutral-950 rounded-md border">
            <BreadCrumbCom
              title="Calendar"
              breadcrumbs={breadcrumbs}
              backButton={<BackButton />}
            />
          </div>

          <div className="bg-white dark:bg-neutral-950 rounded-md border p-4 flex flex-col flex-1">
            <CalendarCom events={events} />
          </div>
        </div>

        <footer className="w-full bg-white dark:bg-background p-3 border-t">
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto px-6">
            <div className="flex items-center gap-3 font-semibold">
              <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg flex items-center justify-center shadow-lg">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="truncate font-semibold text-lg">
                Self Assist
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
