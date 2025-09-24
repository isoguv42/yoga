import { NextResponse } from "next/server";
import { z } from "zod";

import { buildPrompt } from "@/lib/ai/prompts";
import { getGeminiClient } from "@/lib/ai/gemini";

const commandSchema = z.object({
  studioId: z.string().uuid(),
  prompt: z.string().min(4),
  context: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const payload = commandSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ error: payload.error.flatten() }, { status: 400 });
  }

  const command = payload.data;

  try {
    const client = getGeminiClient();
    const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = buildPrompt({
      userPrompt: command.prompt,
      context: command.context,
    });

    const response = await model.generateContent(prompt);
    const text = response.response.text();

    const result = parseGeminiResponse(text);

    return NextResponse.json({
      command: command.prompt,
      plan: result.plan,
      mutations: result.mutations,
      raw: text,
    });
  } catch (error) {
    const err = error as Error;
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

const mutationSchema = z.object({
  plan: z.string(),
  mutations: z
    .array(
      z.object({
        action: z.enum(["add_block", "update_block", "remove_block"]),
        targetId: z.string().optional(),
        block: z.record(z.string(), z.unknown()).optional(),
        notes: z.string().optional(),
      }),
    )
    .default([]),
});

function parseGeminiResponse(text: string) {
  try {
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");

    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error("Response missing JSON payload");
    }

    const maybeJson = text.slice(jsonStart, jsonEnd + 1);
    const parsed = JSON.parse(maybeJson);
    return mutationSchema.parse(parsed);
  } catch {
    return {
      plan: "Could not parse model response.",
      mutations: [],
    };
  }
}

