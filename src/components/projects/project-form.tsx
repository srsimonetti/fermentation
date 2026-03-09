"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const fermentationTypes = [
  "sourdough",
  "kimchi",
  "kombucha",
  "sauerkraut",
  "yogurt",
  "kefir",
  "other",
];

export function ProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedRecipeId = searchParams.get("recipeId");

  const { data: recipes } = trpc.recipes.list.useQuery();
  const selectedRecipe = recipes?.find((r) => r.id === preselectedRecipeId);

  const [name, setName] = useState(selectedRecipe?.name ?? "");
  const [type, setType] = useState(selectedRecipe?.type ?? "");
  const [recipeId, setRecipeId] = useState(preselectedRecipeId ?? "none");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");

  const createProject = trpc.projects.create.useMutation({
    onSuccess: (project) => {
      toast.success("Project created!");
      router.push(`/projects/${project.id}`);
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  // Update name/type when recipe changes
  const handleRecipeChange = (id: string) => {
    setRecipeId(id);
    if (id !== "none") {
      const recipe = recipes?.find((r) => r.id === id);
      if (recipe) {
        setName(recipe.name);
        setType(recipe.type);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProject.mutate({
      name,
      type,
      recipeId: recipeId === "none" ? undefined : recipeId,
      startDate,
      notes: notes || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>New Fermentation Project</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipe">Recipe (optional)</Label>
            <Select value={recipeId} onValueChange={(val) => val !== null && handleRecipeChange(val)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a recipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No recipe (freeform)</SelectItem>
                {recipes?.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My First Sourdough"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Fermentation Type</Label>
            <Select value={type} onValueChange={(val) => val !== null && setType(val)} required>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {fermentationTypes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this project..."
              rows={3}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createProject.isPending || !name || !type}
          >
            {createProject.isPending ? "Creating..." : "Create Project"}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
