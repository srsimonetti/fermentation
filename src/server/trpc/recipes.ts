import { z } from "zod";
import { createTRPCRouter, publicProcedure } from ".";

export const recipesRouter = createTRPCRouter({
  list: publicProcedure
    .input(
      z
        .object({
          type: z.string().optional(),
          difficulty: z.string().optional(),
          search: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.type) where.type = input.type;
      if (input?.difficulty) where.difficulty = input.difficulty;
      if (input?.search) {
        where.OR = [
          { name: { contains: input.search, mode: "insensitive" } },
          { description: { contains: input.search, mode: "insensitive" } },
        ];
      }

      return ctx.db.recipe.findMany({
        where,
        include: {
          steps: { orderBy: { stepNumber: "asc" } },
          ingredients: true,
        },
        orderBy: { name: "asc" },
      });
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.recipe.findUniqueOrThrow({
        where: { id: input.id },
        include: {
          steps: { orderBy: { stepNumber: "asc" } },
          ingredients: true,
        },
      });
    }),
});
