"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { CheckCircle2, Clock } from "lucide-react";

export function UpcomingTasks() {
  const { data: events, isLoading } = trpc.schedule.upcoming.useQuery({
    days: 7,
  });
  const utils = trpc.useUtils();
  const markComplete = trpc.schedule.markComplete.useMutation({
    onSuccess: () => {
      utils.schedule.upcoming.invalidate();
      toast.success("Task completed!");
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-muted" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Upcoming Tasks (7 days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!events?.length ? (
          <p className="text-sm text-muted-foreground">
            No upcoming tasks this week.
          </p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/projects/${event.project.id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {event.title}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{event.project.name}</span>
                    <span>·</span>
                    <span>
                      {format(new Date(event.scheduledAt), "MMM d")}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => markComplete.mutate({ id: event.id })}
                  disabled={markComplete.isPending}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
