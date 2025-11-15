"use client";

import Link from "next/link";
import * as React from "react";
import {
  Clock,
  HelpCircle,
  LogOut,
  Sparkles,
  Calendar,
  Mail,
  LayoutDashboard,
  Combine,
  SquareCheckBig,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { handleLogout } from "@/actions/auth";
import { ThemeToggleMenuItem } from "./theme-toggle";

export function DashboardSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="dark:bg-background">
        <div className="flex items-center gap-3 font-semibold mb-2">
          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg flex items-center justify-center shadow-lg">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="truncate font-semibold text-lg">Self Assist</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="dark:bg-background">
        <SidebarMenu>
          <SidebarMenuItem className="ms-2">
            <Link href="/dashboard">
              <SidebarMenuButton className="cursor-pointer hover:text-foreground">
                <LayoutDashboard className="h-4 w-4 text-green-500" />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem className="ms-2">
            <Link href="/services">
              <SidebarMenuButton className="cursor-pointer hover:text-foreground">
                <Combine className="h-4 w-4 text-green-500" />
                <span>Services</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem className="ms-2">
            <Link href="/tasks">
              <SidebarMenuButton className="cursor-pointer hover:text-foreground">
                <SquareCheckBig className="h-4 w-4 text-green-500" />
                <span>Tasks</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem className="ms-2">
            <Link href="/calendar">
              <SidebarMenuButton className="cursor-pointer hover:text-foreground">
                <Calendar className="h-4 w-4 text-green-500" />
                <span>Calendar</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>

          <SidebarMenuItem className="ms-2">
            <SidebarMenuButton
              asChild
              className="cursor-pointer hover:text-foreground"
            >
              <a
                href="https://mail.google.com/mail/u/0/#inbox"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Mail className="h-4 w-4 text-green-500" />
                <span>Gmails</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="dark:bg-background">
        <SidebarMenu>
          <SidebarMenuItem>
            <ThemeToggleMenuItem />
          </SidebarMenuItem>

          <SidebarMenuItem>
            <Link href="/about">
              <SidebarMenuButton className="cursor-pointer hover:text-foreground">
                <HelpCircle className="h-4 w-4 text-green-500" />
                <span>About Us</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={async () => handleLogout()}
              className="group bg-emerald-200 text-emerald-800 hover:bg-red-50 border border-green-500 hover:border-red-500 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="font-medium">Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
