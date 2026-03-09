import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from ".";

export const sensorsRouter = createTRPCRouter({
  getReadings: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        limit: z.number().default(100),
      })
    )
    .query(async ({ ctx, input }) => {
      return ctx.db.sensorReading.findMany({
        where: {
          projectId: input.projectId,
          project: { userId: ctx.userId },
        },
        orderBy: { timestamp: "desc" },
        take: input.limit,
      });
    }),

  getLatest: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.sensorReading.findFirst({
        where: {
          projectId: input.projectId,
          project: { userId: ctx.userId },
        },
        orderBy: { timestamp: "desc" },
      });
    }),
});
