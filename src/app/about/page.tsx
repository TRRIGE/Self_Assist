import { Calendar, Bell, Mail, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { auth } from "../../../auth";
import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import { redirect } from "next/navigation";

export default async function AboutPage() {
  const session = await auth();
  const user = session ? await getCurrentUser(session) : null;

  if (!session || !user) {
    redirect("/auth");
  }

  return (
    <div className="flex h-screen w-full bg-background">
      <DashboardSidebar />

      <div className="flex flex-col w-full flex-1 overflow-hidden">
        <DashboardHeader userName={user?.name ?? "Guest"} />

        <main className="max-w-4xl mx-auto px-6 py-20 flex-grow">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-foreground">
              About Self Assist
            </h1>

            <Link href="/dashboard">
              <Button
                variant="ghost"
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Home
              </Button>
            </Link>
          </div>

          <p className="text-lg text-muted-foreground mb-10">
            Self Assist is your personal productivity companion. We bring
            together calendar scheduling, reminders, and communication into one
            seamless platform — so you can focus on what matters most.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition">
              <Calendar className="h-8 w-8 text-emerald-500 mb-3" />
              <h3 className="text-xl font-semibold mb-2">Smart Calendar</h3>
              <p className="text-sm text-muted-foreground">
                Schedule events that sync directly with Google Calendar. Manage,
                update, and delete them effortlessly from Self Assist.
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition">
              <Bell className="h-8 w-8 text-emerald-500 mb-3" />
              <h3 className="text-xl font-semibold mb-2">Custom Reminders</h3>
              <p className="text-sm text-muted-foreground">
                Set up reminders for important tasks and events. Never miss
                deadlines, meetings, or personal commitments.
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition">
              <Mail className="h-8 w-8 text-emerald-500 mb-3" />
              <h3 className="text-xl font-semibold mb-2">
                Unified Email Sharing
              </h3>
              <p className="text-sm text-muted-foreground">
                Share updates and notifications with your contacts directly from
                one platform — no switching apps required.
              </p>
            </div>
          </div>

          <div className="bg-muted/40 p-8 rounded-xl border">
            <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              At <span className="font-semibold">Self Assist</span>, our goal is
              to simplify productivity by bringing all your essential tools into
              one place. From scheduling to reminders and communication, we
              empower you to manage life effortlessly.
            </p>
          </div>
        </main>

        <footer className="w-full bg-white dark:bg-background p-3 border-t fixed bottom-0 left-0">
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
