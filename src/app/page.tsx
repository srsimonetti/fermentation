"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { ProjectCard } from "@/components/dashboard/project-card";
import { UpcomingTasks } from "@/components/dashboard/upcoming-tasks";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

function DashboardContent() {
  const { data: activeProjects } = trpc.projects.list.useQuery({
    status: "active",
  });
  const { data: completedProjects } = trpc.projects.list.useQuery({
    status: "completed",
  });
  const { data: pausedProjects } = trpc.projects.list.useQuery({
    status: "paused",
  });
  const { data: upcomingEvents } = trpc.schedule.upcoming.useQuery({
    days: 7,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your fermentation projects
          </p>
        </div>
        <Button render={<Link href="/projects/new" />}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      <StatsOverview
        activeCount={activeProjects?.length ?? 0}
        completedCount={completedProjects?.length ?? 0}
        upcomingTasksCount={upcomingEvents?.length ?? 0}
        pausedCount={pausedProjects?.length ?? 0}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">Active Projects</h2>
          {!activeProjects?.length ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-muted-foreground mb-4">
                No active projects yet.
              </p>
              <Button variant="outline" render={<Link href="/recipes" />}>
                Browse Recipes
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {activeProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>

        <div>
          <UpcomingTasks />
        </div>
      </div>
    </div>
  );
}

function SignedOutView() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="text-6xl">🫙</div>
        <h1 className="text-4xl font-bold">Fermentation Manager</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Track your fermentation projects, follow recipes, manage schedules,
          and monitor sensors — all in one place.
        </p>
        <Button size="lg" render={<Link href="/auth/signin" />}>
          Get Started
        </Button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    return <SignedOutView />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1 p-6">
          <DashboardContent />
        </main>
      </div>
    </div>
  );
}
