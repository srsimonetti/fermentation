"use client";

import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ScheduleEvent {
  id: string;
  title: string;
  description: string | null;
  scheduledAt: Date;
  eventType: string;
  completed: boolean;
  completedAt: Date | null;
  relatedStepNumber: number | null;
}

interface ProjectTimelineProps {
  events: ScheduleEvent[];
  projectId: string;
}

export function ProjectTimeline({ events, projectId }: ProjectTimelineProps) {
  const utils = trpc.useUtils();
  const markComplete = trpc.schedule.markComplete.useMutation({
    onSuccess: () => {
      utils.projects.getById.invalidate({ id: projectId });
      toast.success("Step marked as complete!");
    },
  });

  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No schedule events for this project.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => {
        const isPast = new Date(event.scheduledAt) < new Date();
        return (
          <div
            key={event.id}
            className="flex gap-3 rounded-lg border p-3"
          >
            <div className="mt-0.5">
              {event.completed ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : isPast ? (
                <Clock className="h-5 w-5 text-yellow-500" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-medium text-sm">{event.title}</p>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(event.scheduledAt), "MMM d, yyyy")}
                </span>
              </div>
              {event.description && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {event.description}
                </p>
              )}
              {!event.completed && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-1"
                  onClick={() => markComplete.mutate({ id: event.id })}
                  disabled={markComplete.isPending}
                >
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
