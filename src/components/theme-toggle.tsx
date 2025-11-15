"use client";

import { SidebarMenuButton } from "./ui/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggleMenuItem() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
      <SidebarMenuButton
        className="cursor-pointer hover:text-foreground group flex items-center gap-2"
        onClick={toggleTheme}
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-green-500" />
        ) : (
          <Moon className="h-4 w-4 text-green-500" />
        )}
        <span>{theme === "dark" ? "Light" : "Dark"}</span>
      </SidebarMenuButton>
  );
}
