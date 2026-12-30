"use client";

import Link from "next/link";
import {
  CalendarCheck,
  CalendarCheck2,
  CalendarClock,
  CalendarX,
  PhoneIncoming,
  PhoneOutgoing,
  UserCog,
  Bot,
  PhoneMissed,
  PhoneOff,
  Flag,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ErrorBanner } from "@/components/common/error-banner";
import { useDashboardStats } from "@/features/dashboard/hooks";
import { cn } from "@/lib/utils";

export default function OverviewPage() {
  const { data, isLoading, isError } = useDashboardStats();

  if (isLoading) return <LoadingSpinner />;
  if (isError || !data) return <ErrorBanner message="Failed to load dashboard stats" />;

  // Each tile links to the list page that holds the rows behind its count, pre-filtered to match
  // (and with no date range, since these counts are all-time) — clicking a number should show
  // exactly the rows that made it up.
  const tiles: { label: string; value: number; icon: LucideIcon; tone: "accent" | "secondary" | "success" | "destructive" | "muted"; href: string }[] = [
    { label: "Booked Appointments", value: data.booked_appointments, icon: CalendarCheck, tone: "success", href: "/appointments?status=booked" },
    { label: "Confirmed Appointments", value: data.confirmed_appointments ?? 0, icon: CalendarCheck2, tone: "success", href: "/appointments?status=confirmed" },
    { label: "Rescheduled Appointments", value: data.rescheduled_appointments, icon: CalendarClock, tone: "secondary", href: "/appointments?status=rescheduled" },
    { label: "Cancelled Appointments", value: data.cancelled_appointments, icon: CalendarX, tone: "destructive", href: "/appointments?status=cancelled" },
    { label: "Inbound Calls", value: data.inbound_calls, icon: PhoneIncoming, tone: "accent", href: "/calls?call_type=inbound" },
    { label: "Outbound Calls", value: data.outbound_calls, icon: PhoneOutgoing, tone: "accent", href: "/calls?call_type=outbound_admin_scheduled" },
    { label: "Admin Scheduled Calls", value: data.admin_scheduled_calls, icon: UserCog, tone: "secondary", href: "/schedule?call_purpose=admin_scheduled" },
    { label: "Agent Scheduled Calls", value: data.agent_scheduled_calls, icon: Bot, tone: "secondary", href: "/schedule?call_purpose=person_requested_callback" },
    { label: "Missed Calls", value: data.missed_calls, icon: PhoneMissed, tone: "destructive", href: "/schedule?status=missed" },
    { label: "No Response", value: data.no_response_calls ?? 0, icon: PhoneOff, tone: "destructive", href: "/schedule?status=no_response" },
    { label: "Emergency Calls", value: data.red_flag_calls ?? 0, icon: Flag, tone: "destructive", href: "/calls?is_emergency=true" },
  ];

  const toneClasses: Record<(typeof tiles)[number]["tone"], string> = {
    accent: "bg-accent/10 text-accent",
    secondary: "bg-secondary/10 text-secondary",
    success: "bg-success-bg text-success",
    destructive: "bg-destructive-bg text-destructive",
    muted: "bg-muted text-muted-foreground",
  };

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">
        A live snapshot of calls and appointments handled by the assistant.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href}>
            <Card className="cursor-pointer transition-colors hover:border-accent/40 hover:shadow-md">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>{tile.label}</CardTitle>
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md", toneClasses[tile.tone])}>
                  <tile.icon size={16} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tracking-tight">{tile.value.toLocaleString()}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
