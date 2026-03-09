import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from ".";
import { syncProjectToCalendar } from "../calendar";

export const scheduleRouter = createTRPCRouter({
  listByProject: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.scheduleEvent.findMany({
        where: {
          projectId: input.projectId,
          project: { userId: ctx.userId },
        },
        orderBy: { scheduledAt: "asc" },
      });
    }),

  upcoming: protectedProcedure
    .input(
      z
        .object({
          days: z.number().default(7),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const future = new Date();
      future.setDate(future.getDate() + (input?.days ?? 7));

      return ctx.db.scheduleEvent.findMany({
        where: {
          project: { userId: ctx.userId },
          scheduledAt: { gte: now, lte: future },
          completed: false,
        },
        include: {
          project: { select: { id: true, name: true, type: true } },
        },
        orderBy: { scheduledAt: "asc" },
      });
    }),

  markComplete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const event = await ctx.db.scheduleEvent.findFirstOrThrow({
        where: { id: input.id, project: { userId: ctx.userId } },
      });

      return ctx.db.scheduleEvent.update({
        where: { id: event.id },
        data: { completed: true, completedAt: new Date() },
      });
    }),

  syncToCalendar: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Get the user's Google access token
      const account = await ctx.db.account.findFirst({
        where: { userId: ctx.userId, provider: "google" },
      });

      if (!account?.access_token) {
        throw new Error(
          "No Google account linked. Please sign in with Google to sync calendar."
        );
      }

      return syncProjectToCalendar(account.access_token, input.projectId);
    }),
});
