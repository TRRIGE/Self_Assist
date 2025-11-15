import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { auth } from "../../../auth";
import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import DashboardCharts from "@/components/dashboardCharts";
import { Sparkles } from "lucide-react";
import { getDashboardCounts } from "@/actions/dashboard";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  const user = session ? await getCurrentUser(session) : null;

  if (!session || !user) {
    redirect("/auth");
  }

  const counts = await getDashboardCounts(user?.id as string);

  return (
    <div className="flex h-screen w-full bg-background">
      <DashboardSidebar />
      <div className="flex flex-col w-full flex-1 overflow-hidden">
        <DashboardHeader userName={user?.name ?? "Guest"} />
        <DashboardCharts counts={counts} />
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
