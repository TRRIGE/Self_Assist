"use client";

import { User } from "lucide-react";
import { SidebarTrigger } from "./ui/sidebar";
import { usePathname } from "next/navigation";

export function DashboardHeader({ userName }: { userName: any }) {
  const pathname = usePathname();

  const routeTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/services": "Services",
    "/about": "About Us",
    "/tasks": "Tasks",
    "/calendar": "Calendar"
  };

  const title = routeTitles[pathname] || "Self Assist";

  return (
    <header className="border-b z-40 h-14 w-full md:w-[calc(100%-var(--sidebar-width))] fixed bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center px-4">
        <div className="flex items-center gap-2 font-semibold">
          <SidebarTrigger className="border rounded-lg p-2 text-sm hover:bg-gray-100 cursor-pointer" />
          <span>{title}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-2 bg-emerald-200 text-emerald-800 px-3 py-1 rounded-full font-medium">
            <User className="h-5 w-5" />
            <span>{userName}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
