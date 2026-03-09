import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You are a knowledgeable fermentation expert assistant. You help users with their fermentation projects including sourdough, kimchi, kombucha, sauerkraut, yogurt, kefir, and other fermented foods and beverages.

You provide practical, safe advice about:
- Temperature and humidity requirements
- Ingredient substitutions and ratios
- Troubleshooting fermentation issues
- Timing and scheduling
- Food safety considerations
- Flavor development and customization

Keep responses concise and actionable. If the user provides recipe or project context, reference it in your answers.`;

export async function POST(req: NextRequest) {
  try {
    const { message, history, recipeContext, projectContext } = await req.json();

    let contextualSystem = SYSTEM_PROMPT;
    if (recipeContext) {
      contextualSystem += `\n\nCurrent recipe context:\n${recipeContext}`;
    }
    if (projectContext) {
      contextualSystem += `\n\nCurrent project context:\n${projectContext}`;
    }

    const messages = [
      ...((history ?? []) as { role: "user" | "assistant"; content: string }[]).map(
        (msg: { role: "user" | "assistant"; content: string }) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })
      ),
      { role: "user" as const, content: message },
    ];

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: contextualSystem,
      messages,
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ response: text });
  } catch (error) {
    console.error("AI assist error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
