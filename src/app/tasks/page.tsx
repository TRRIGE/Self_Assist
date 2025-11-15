import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { auth } from "../../../auth";
import { getCurrentUser } from "@/features/auth/user-auth-session-model.server";
import { Sparkles } from "lucide-react";
import { AddTaskButton } from "@/components/task/buttons";
import { BackButton } from "@/components/bredcrumbBackButton";
import { BreadCrumbCom } from "@/components/bredcrumb";
import { DataTable } from "@/components/dataTable";
import { columns_task } from "@/components/task/columns_task";
import { getAssignableUsers, getTasks } from "@/actions/task";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  const user = session ? await getCurrentUser(session) : null;

  if (!session || !user) {
    redirect("/auth");
  }

  const [tasks, assignableUsers] = await Promise.all([
    getTasks(user?.id),
    user?.email ? getAssignableUsers(user.email) : [],
  ]);

  const breadcrumbs = [
    { href: "/dashboard", text: "Dashboard" },
    { href: "/services", text: "Services" },
    { href: "/calendar", text: "Calendar" },
  ];

  return (
    <div className="flex h-screen w-full bg-background">
      <DashboardSidebar />

      <div className="flex flex-col w-full flex-1 overflow-hidden">
        <DashboardHeader userName={user?.name ?? "Guest"} />
        <div className="p-6">
          <div className="mb-6 p-5 flex items-center justify-between bg-white dark:bg-neutral-950 rounded-md border mt-15">
            <BreadCrumbCom
              title={"Tasks"}
              breadcrumbs={breadcrumbs}
              backButton={<BackButton />}
            />
          </div>
          <div className="p-6 border rounded-md">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-semibold">Task Overview</h1>
              <AddTaskButton users={assignableUsers} />
            </div>

            <div className="flex-1 overflow-y-auto">
              <DataTable
                columns={columns_task}
                data={tasks}
                filter="title"
                sort="status"
              />
            </div>
          </div>
        </div>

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
