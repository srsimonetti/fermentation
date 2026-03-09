import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface RecipeIngredientData {
  name: string;
  quantity: number;
  unit: string;
  notes?: string;
}

interface RecipeStepData {
  stepNumber: number;
  title: string;
  description: string;
  durationMinutes?: number;
  dayOffset: number;
  idealTempMin?: number;
  idealTempMax?: number;
  idealHumidMin?: number;
  idealHumidMax?: number;
}

interface RecipeData {
  name: string;
  description: string;
  type: string;
  difficulty: string;
  duration: string;
  ingredients: RecipeIngredientData[];
  steps: RecipeStepData[];
}

async function main() {
  console.log("Seeding recipes...");

  const recipesDir = path.join(__dirname, "..", "recipes");
  const files = fs.readdirSync(recipesDir).filter((f) => f.endsWith(".json"));

  for (const file of files) {
    const data: RecipeData = JSON.parse(
      fs.readFileSync(path.join(recipesDir, file), "utf-8")
    );

    const existing = await prisma.recipe.findFirst({
      where: { name: data.name, isBuiltIn: true },
    });

    if (existing) {
      console.log(`  Skipping "${data.name}" (already exists)`);
      continue;
    }

    await prisma.recipe.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type,
        difficulty: data.difficulty,
        duration: data.duration,
        isBuiltIn: true,
        ingredients: {
          create: data.ingredients.map((ing) => ({
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
            notes: ing.notes,
          })),
        },
        steps: {
          create: data.steps.map((step) => ({
            stepNumber: step.stepNumber,
            title: step.title,
            description: step.description,
            durationMinutes: step.durationMinutes,
            dayOffset: step.dayOffset ?? 0,
            idealTempMin: step.idealTempMin,
            idealTempMax: step.idealTempMax,
            idealHumidMin: step.idealHumidMin,
            idealHumidMax: step.idealHumidMax,
          })),
        },
      },
    });

    console.log(`  Created recipe: "${data.name}"`);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
