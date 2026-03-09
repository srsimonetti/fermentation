"use client";

import { use } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { RecipeSteps } from "@/components/recipes/recipe-steps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AiAssistChat } from "@/components/recipes/ai-assist-chat";
import { ArrowLeft, Clock, ChefHat, Plus } from "lucide-react";

export default function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: recipe, isLoading } = trpc.recipes.getById.useQuery({ id });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-4 w-96 animate-pulse rounded bg-muted" />
        <div className="h-64 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!recipe) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/recipes" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{recipe.name}</h1>
          <p className="text-muted-foreground">{recipe.description}</p>
        </div>
        <Button render={<Link href={`/projects/new?recipeId=${recipe.id}`} />}>
          <Plus className="mr-2 h-4 w-4" />
          Start Project
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Badge variant="outline" className="gap-1">
          <Clock className="h-3 w-3" />
          {recipe.duration}
        </Badge>
        <Badge variant="outline" className="gap-1">
          <ChefHat className="h-3 w-3" />
          {recipe.type}
        </Badge>
        <Badge variant="secondary">{recipe.difficulty}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">Steps</h2>
          <RecipeSteps steps={recipe.steps} />
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Ingredients</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing, i) => (
                  <li key={ing.id}>
                    <div className="flex justify-between">
                      <span className="font-medium">{ing.name}</span>
                      <span className="text-muted-foreground">
                        {ing.quantity} {ing.unit}
                      </span>
                    </div>
                    {ing.notes && (
                      <p className="text-xs text-muted-foreground">
                        {ing.notes}
                      </p>
                    )}
                    {i < recipe.ingredients.length - 1 && (
                      <Separator className="mt-2" />
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <AiAssistChat
        recipeContext={`Recipe: ${recipe.name}\nType: ${recipe.type}\nDifficulty: ${recipe.difficulty}\nDuration: ${recipe.duration}\nIngredients: ${recipe.ingredients.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(", ")}`}
      />
    </div>
  );
}
