"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

const fermentationTypes = [
  { value: "all", label: "All Types" },
  { value: "sourdough", label: "Sourdough" },
  { value: "kimchi", label: "Kimchi" },
  { value: "kombucha", label: "Kombucha" },
  { value: "sauerkraut", label: "Sauerkraut" },
  { value: "yogurt", label: "Yogurt" },
  { value: "kefir", label: "Kefir" },
];

const difficulties = [
  { value: "all", label: "All Levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export default function RecipesPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");

  const { data: recipes, isLoading } = trpc.recipes.list.useQuery({
    search: search || undefined,
    type: type === "all" ? undefined : type,
    difficulty: difficulty === "all" ? undefined : difficulty,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Recipe Library</h1>
        <p className="text-muted-foreground">
          Browse fermentation recipes and start a new project
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search recipes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={type} onValueChange={(val) => val !== null && setType(val)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {fermentationTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={difficulty} onValueChange={(val) => val !== null && setDifficulty(val)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            {difficulties.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      ) : recipes?.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          No recipes found. Try adjusting your filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes?.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
