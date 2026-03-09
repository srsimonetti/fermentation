"use client";

import { use } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { trpc } from "@/lib/trpc";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { ProjectTimeline } from "@/components/projects/project-timeline";
import { RecipeSteps } from "@/components/recipes/recipe-steps";
import { TemperatureChart } from "@/components/sensors/temperature-chart";
import { HumidityChart } from "@/components/sensors/humidity-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AiAssistChat } from "@/components/recipes/ai-assist-chat";
import { ArrowLeft, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: project, isLoading } = trpc.projects.getById.useQuery({ id });
  const utils = trpc.useUtils();

  const updateProject = trpc.projects.update.useMutation({
    onSuccess: () => {
      utils.projects.getById.invalidate({ id });
      toast.success("Project updated!");
    },
  });

  const syncCalendar = trpc.schedule.syncToCalendar.useMutation({
    onSuccess: (results) => {
      toast.success(`Synced ${results.length} events to Google Calendar!`);
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-64 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!project) return null;

  const hasSensorData = project.sensorReadings.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/projects" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="text-muted-foreground">
            Started {format(new Date(project.startDate), "MMMM d, yyyy")}
            {project.recipe && ` — ${project.recipe.name}`}
          </p>
        </div>
        <Select
          value={project.status}
          onValueChange={(status) =>
            status !== null && updateProject.mutate({ id: project.id, status })
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => syncCalendar.mutate({ projectId: project.id })}
          disabled={syncCalendar.isPending}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {syncCalendar.isPending ? "Syncing..." : "Sync Calendar"}
        </Button>
      </div>

      <Tabs defaultValue="timeline">
        <TabsList>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          {project.recipe && <TabsTrigger value="steps">Steps</TabsTrigger>}
          <TabsTrigger value="notes">Notes</TabsTrigger>
          {hasSensorData && (
            <TabsTrigger value="sensors">Sensors</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="timeline" className="mt-4">
          <ProjectTimeline
            events={project.scheduleEvents}
            projectId={project.id}
          />
        </TabsContent>

        {project.recipe && (
          <TabsContent value="steps" className="mt-4">
            <RecipeSteps
              steps={project.recipe.steps}
              currentStep={project.currentStep}
            />
          </TabsContent>
        )}

        <TabsContent value="notes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {editingNotes ? (
                <div className="space-y-2">
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={6}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateProject.mutate({
                          id: project.id,
                          notes,
                        });
                        setEditingNotes(false);
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingNotes(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {project.notes || "No notes yet."}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => {
                      setNotes(project.notes ?? "");
                      setEditingNotes(true);
                    }}
                  >
                    Edit Notes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {hasSensorData && (
          <TabsContent value="sensors" className="mt-4 space-y-4">
            <TemperatureChart readings={project.sensorReadings} />
            <HumidityChart readings={project.sensorReadings} />
          </TabsContent>
        )}
      </Tabs>

      <AiAssistChat
        projectContext={`Project: ${project.name}\nType: ${project.type}\nStatus: ${project.status}\nStarted: ${format(new Date(project.startDate), "MMMM d, yyyy")}${project.recipe ? `\nRecipe: ${project.recipe.name}` : ""}\nCurrent Step: ${project.currentStep}`}
      />
    </div>
  );
}
