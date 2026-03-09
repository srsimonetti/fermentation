"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Thermometer, Clock } from "lucide-react";

interface Step {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  durationMinutes: number | null;
  dayOffset: number;
  idealTempMin: number | null;
  idealTempMax: number | null;
}

interface RecipeStepsProps {
  steps: Step[];
  currentStep?: number;
}

export function RecipeSteps({ steps, currentStep }: RecipeStepsProps) {
  return (
    <div className="space-y-4">
      {steps.map((step) => {
        const isActive = currentStep === step.stepNumber;
        const isCompleted = currentStep !== undefined && currentStep > step.stepNumber;

        return (
          <Card
            key={step.id}
            className={
              isActive
                ? "border-primary ring-2 ring-primary/20"
                : isCompleted
                  ? "opacity-60"
                  : ""
            }
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                    isCompleted
                      ? "bg-green-500 text-white"
                      : isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? "✓" : step.stepNumber}
                </div>
                <CardTitle className="text-base">{step.title}</CardTitle>
                {isActive && (
                  <Badge variant="default" className="ml-auto">
                    Current
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                {step.description}
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {step.dayOffset > 0 && (
                  <span className="flex items-center gap-1">
                    Day {step.dayOffset}
                  </span>
                )}
                {step.durationMinutes && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {step.durationMinutes >= 60
                      ? `${Math.floor(step.durationMinutes / 60)}h ${step.durationMinutes % 60}m`
                      : `${step.durationMinutes}m`}
                  </span>
                )}
                {step.idealTempMin !== null && step.idealTempMax !== null && (
                  <span className="flex items-center gap-1">
                    <Thermometer className="h-3 w-3" />
                    {step.idealTempMin}-{step.idealTempMax}°C
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
