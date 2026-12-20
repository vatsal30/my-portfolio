"use client";

import { Home, Briefcase, FileText, Heart, Wrench, User, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/useMounted";
import { FloatingNav } from "./ui/floating-navbar";

function MobileThemeSwitch() {
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="text-zinc-600 hover:text-purple-600 dark:text-zinc-300 dark:hover:text-purple-400"
    >
      {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}

export function TopNavigation() {
  const navItems = [
    {
      name: "Home",
      link: "/",
      icon: <Home className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
    {
      name: "About",
      link: "/about",
      icon: <User className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
    {
      name: "Projects",
      link: "/projects",
      icon: <Briefcase className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
    {
      name: "Notes",
      link: "/notes",
      icon: <FileText className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
    {
      name: "Interests",
      link: "/interests",
      icon: <Heart className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
    {
      name: "Toolkit",
      link: "/toolkit",
      icon: <Wrench className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />,
    },
  ];

  return <FloatingNav navItems={navItems} trailing={<MobileThemeSwitch />} />;
}
