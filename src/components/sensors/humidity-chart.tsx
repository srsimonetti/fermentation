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
import { Droplets } from "lucide-react";
import { format } from "date-fns";

interface Reading {
  id: string;
  humidity: number | null;
  timestamp: Date;
}

interface HumidityChartProps {
  readings: Reading[];
}

export function HumidityChart({ readings }: HumidityChartProps) {
  const data = readings
    .filter((r) => r.humidity !== null)
    .reverse()
    .map((r) => ({
      time: format(new Date(r.timestamp), "MMM d HH:mm"),
      humidity: r.humidity,
    }));

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Droplets className="h-5 w-5" />
          Humidity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" fontSize={12} />
            <YAxis unit="%" fontSize={12} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="humidity"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
