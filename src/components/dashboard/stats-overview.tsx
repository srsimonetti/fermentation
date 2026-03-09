"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

interface StatsOverviewProps {
  activeCount: number;
  completedCount: number;
  upcomingTasksCount: number;
  pausedCount: number;
}

export function StatsOverview({
  activeCount,
  completedCount,
  upcomingTasksCount,
  pausedCount,
}: StatsOverviewProps) {
  const stats = [
    {
      title: "Active Projects",
      value: activeCount,
      icon: FlaskConical,
      color: "text-blue-500",
    },
    {
      title: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-green-500",
    },
    {
      title: "Upcoming Tasks",
      value: upcomingTasksCount,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      title: "Paused",
      value: pausedCount,
      icon: AlertTriangle,
      color: "text-orange-500",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
