import { createTRPCRouter } from ".";
import { recipesRouter } from "./recipes";
import { projectsRouter } from "./projects";
import { scheduleRouter } from "./schedule";
import { sensorsRouter } from "./sensors";

export const appRouter = createTRPCRouter({
  recipes: recipesRouter,
  projects: projectsRouter,
  schedule: scheduleRouter,
  sensors: sensorsRouter,
});

export type AppRouter = typeof appRouter;
