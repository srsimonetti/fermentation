import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from ".";

export const projectsRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          status: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = { userId: ctx.userId };
      if (input?.status) where.status = input.status;

      return ctx.db.fermentationProject.findMany({
        where,
        include: {
          recipe: true,
          scheduleEvents: {
            where: { completed: false },
            orderBy: { scheduledAt: "asc" },
            take: 3,
          },
        },
        orderBy: { updatedAt: "desc" },
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.fermentationProject.findFirstOrThrow({
        where: { id: input.id, userId: ctx.userId },
        include: {
          recipe: {
            include: {
              steps: { orderBy: { stepNumber: "asc" } },
              ingredients: true,
            },
          },
          scheduleEvents: { orderBy: { scheduledAt: "asc" } },
          sensorReadings: {
            orderBy: { timestamp: "desc" },
            take: 100,
          },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        type: z.string(),
        recipeId: z.string().optional(),
        startDate: z.string().transform((s) => new Date(s)),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.db.fermentationProject.create({
        data: {
          userId: ctx.userId,
          name: input.name,
          type: input.type,
          recipeId: input.recipeId,
          startDate: input.startDate,
          notes: input.notes,
        },
      });

      // Auto-generate schedule events from recipe steps
      if (input.recipeId) {
        const recipe = await ctx.db.recipe.findUnique({
          where: { id: input.recipeId },
          include: { steps: { orderBy: { stepNumber: "asc" } } },
        });

        if (recipe?.steps.length) {
          const events = recipe.steps.map((step) => ({
            projectId: project.id,
            title: step.title,
            description: step.description,
            scheduledAt: new Date(
              input.startDate.getTime() +
                step.dayOffset * 24 * 60 * 60 * 1000
            ),
            eventType: "step" as const,
            relatedStepNumber: step.stepNumber,
          }));

          await ctx.db.scheduleEvent.createMany({ data: events });
        }
      }

      return project;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        status: z.string().optional(),
        currentStep: z.number().optional(),
        notes: z.string().optional(),
        endDate: z
          .string()
          .transform((s) => new Date(s))
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.fermentationProject.update({
        where: { id, userId: ctx.userId },
        data,
      });
    }),

  archive: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.fermentationProject.update({
        where: { id: input.id, userId: ctx.userId },
        data: { status: "completed", endDate: new Date() },
      });
    }),
});
