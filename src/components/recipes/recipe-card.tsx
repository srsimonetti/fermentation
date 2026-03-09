"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Clock, ChefHat } from "lucide-react";

const typeIcons: Record<string, string> = {
  sourdough: "🍞",
  kimchi: "🥬",
  kombucha: "🍵",
  sauerkraut: "🥒",
  yogurt: "🥛",
  kefir: "🥛",
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  intermediate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  advanced: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

interface RecipeCardProps {
  recipe: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    difficulty: string;
    duration: string;
  };
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Link href={`/recipes/${recipe.id}`}>
      <Card className="h-full transition-colors hover:bg-accent/50">
        <CardHeader>
          <div className="flex items-start justify-between">
            <span className="text-3xl">{typeIcons[recipe.type] ?? "🫙"}</span>
            <Badge
              variant="secondary"
              className={difficultyColors[recipe.difficulty] ?? ""}
            >
              {recipe.difficulty}
            </Badge>
          </div>
          <CardTitle className="text-lg">{recipe.name}</CardTitle>
          <CardDescription className="line-clamp-2">
            {recipe.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {recipe.duration}
            </div>
            <div className="flex items-center gap-1">
              <ChefHat className="h-4 w-4" />
              {recipe.type}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
