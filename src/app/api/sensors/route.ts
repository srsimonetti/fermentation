import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { z } from "zod";

const sensorSchema = z.object({
  projectId: z.string(),
  sensorId: z.string().optional(),
  temperature: z.number().optional(),
  humidity: z.number().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = sensorSchema.parse(body);

    if (data.temperature === undefined && data.humidity === undefined) {
      return NextResponse.json(
        { error: "Must provide at least temperature or humidity" },
        { status: 400 }
      );
    }

    // Verify project exists
    const project = await db.fermentationProject.findUnique({
      where: { id: data.projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const reading = await db.sensorReading.create({
      data: {
        projectId: data.projectId,
        sensorId: data.sensorId,
        temperature: data.temperature,
        humidity: data.humidity,
      },
    });

    return NextResponse.json(reading, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
