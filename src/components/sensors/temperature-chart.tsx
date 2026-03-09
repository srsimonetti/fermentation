"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Thermometer } from "lucide-react";
import { format } from "date-fns";

interface Reading {
  id: string;
  temperature: number | null;
  timestamp: Date;
}

interface TemperatureChartProps {
  readings: Reading[];
}

export function TemperatureChart({ readings }: TemperatureChartProps) {
  const data = readings
    .filter((r) => r.temperature !== null)
    .reverse()
    .map((r) => ({
      time: format(new Date(r.timestamp), "MMM d HH:mm"),
      temperature: r.temperature,
    }));

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Thermometer className="h-5 w-5" />
          Temperature
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" fontSize={12} />
            <YAxis unit="°C" fontSize={12} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="temperature"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
