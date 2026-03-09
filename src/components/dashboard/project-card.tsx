"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";

const typeIcons: Record<string, string> = {
  sourdough: "🍞",
  kimchi: "🥬",
  kombucha: "🍵",
  sauerkraut: "🥒",
  yogurt: "🥛",
  kefir: "🥛",
};

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    type: string;
    status: string;
    startDate: Date;
    currentStep: number;
    recipe: { name: string; steps?: { id: string }[] } | null;
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const totalSteps = project.recipe?.steps?.length ?? 0;
  const progress =
    totalSteps > 0
      ? Math.round((project.currentStep / totalSteps) * 100)
      : 0;

  return (
    <Link href={`/projects/${project.id}`}>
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
          <p className="text-sm text-muted-foreground">
            Started {format(new Date(project.startDate), "MMM d, yyyy")}
          </p>
          {totalSteps > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>
                  Step {project.currentStep} of {totalSteps}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
