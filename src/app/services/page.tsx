import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import DashboardPageComponent from "./dashboard-page-component";
import { auth } from "../../../auth";
import { createAssistantDefaultMessage, getMessages } from "@/actions/messages";
import { getCalendarEvents } from "@/actions/calendar";
import { getEmails } from "@/actions/emails";
import { getReminders } from "@/actions/reminder";
import { redirect } from "next/navigation";

const Dashboard = async () => {
  const session = await auth();
  const user = session ? await getCurrentUser(session) : null;

  if (!session || !user) {
    redirect("/auth");
  }

  if (user.messages.length === 0) {
    // Create a default message if none exist
    await createAssistantDefaultMessage(user.id);
  }

  const [messages, calendarEvents, emails, reminders] = await Promise.all([
    getMessages(user.id),
    getCalendarEvents(user.id),
    getEmails(user.id),
    getReminders(user.id),
  ]);

  return (
    <DashboardPageComponent
      calendarEvents={calendarEvents}
      messages={messages}
      user={user}
      emails={emails}
      reminders={reminders}
    />
  );
};

export default Dashboard;
