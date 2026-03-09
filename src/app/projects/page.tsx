"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { trpc } from "@/lib/trpc";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

const typeIcons: Record<string, string> = {
  sourdough: "🍞",
  kimchi: "🥬",
  kombucha: "🍵",
  sauerkraut: "🥒",
  yogurt: "🥛",
  kefir: "🥛",
};

export default function ProjectsPage() {
  const [status, setStatus] = useState("all");
  const { data: projects, isLoading } = trpc.projects.list.useQuery({
    status: status === "all" ? undefined : status,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage your fermentation projects
          </p>
        </div>
        <Button render={<Link href="/projects/new" />}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      <Select value={status} onValueChange={(val) => val !== null && setStatus(val)}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Projects</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="paused">Paused</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
        </SelectContent>
      </Select>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : projects?.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground mb-4">No projects yet.</p>
          <Button render={<Link href="/projects/new" />}>
            Create your first project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects?.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="h-full transition-colors hover:bg-accent/50">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <span className="text-2xl">
                      {typeIcons[project.type] ?? "🫙"}
                    </span>
                    <ProjectStatusBadge status={project.status} />
                  </div>
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>
                      Started{" "}
                      {format(new Date(project.startDate), "MMM d, yyyy")}
                    </p>
                    {project.recipe && (
                      <p>Recipe: {project.recipe.name}</p>
                    )}
                    {project.scheduleEvents.length > 0 && (
                      <p className="text-xs">
                        Next:{" "}
                        {project.scheduleEvents[0].title}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
