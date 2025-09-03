"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  BrainCircuit,
  Bug,
  Globe,
  LayoutDashboard,
  Menu,
  FlaskConical,
  TrendingUp,
  LineChart,
  Users,
  Building,
} from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/icons";

const navigationItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/crop-advisory", label: "Crop Advisory", icon: BrainCircuit },
  { href: "/dashboard/fertilizer-guidance", label: "Fertilizer Guide", icon: FlaskConical },
  { href: "/dashboard/pest-detection", label: "Pest Detection", icon: Bug },
  { href: "/dashboard/yield-prediction", label: "Yield Prediction", icon: LineChart },
  { href: "/dashboard/market-price-prediction", label: "Market Prices", icon: TrendingUp },
  { href: "/dashboard/community-forum", label: "Community Forum", icon: Users },
  { href: "/dashboard/government-schemes", label: "Govt. Schemes", icon: Building },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const NavLink = ({
    href,
    label,
    icon: Icon,
    isMobile = false,
  }: {
    href: string;
    label: string;
    icon: React.ElementType;
    isMobile?: boolean;
  }) => (
    <Link
      href={href}
      onClick={() => isMobile && setOpen(false)}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
        pathname === href && "bg-muted text-primary"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );

  const sidebarNav = (
    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
      {navigationItems.map((item) => (
        <NavLink key={item.href} {...item} />
      ))}
    </nav>
  );

  const mobileSidebarNav = (
    <nav className="grid gap-2 text-lg font-medium">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 text-lg font-semibold mb-4"
        onClick={() => setOpen(false)}
      >
        <Logo className="h-6 w-6 text-primary" />
        <span className="font-headline">Mitti Gyan</span>
      </Link>
      {navigationItems.map((item) => (
        <NavLink key={item.href} {...item} isMobile={true} />
      ))}
    </nav>
  );

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Logo className="h-6 w-6 text-primary" />
              <span className="font-headline">Mitti Gyan</span>
            </Link>
          </div>
          <div className="flex-1 py-4">
            {sidebarNav}
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col bg-card">
              {mobileSidebarNav}
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Globe className="h-5 w-5" />
                <span className="sr-only">Change language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>English</DropdownMenuItem>
              <DropdownMenuItem>हिन्दी (Hindi)</DropdownMenuItem>
              <DropdownMenuItem>தமிழ் (Tamil)</DropdownMenuItem>
              <DropdownMenuItem>తెలుగు (Telugu)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
