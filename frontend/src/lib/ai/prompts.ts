import { z } from "zod";

const promptBuilderSchema = z.object({
  userPrompt: z.string(),
  context: z
    .object({
      studioTitle: z.string().optional(),
      activeLayout: z.unknown().optional(),
    })
    .optional(),
});

export function buildPrompt(input: z.input<typeof promptBuilderSchema>) {
  const payload = promptBuilderSchema.parse(input);

  const lines = [
    "You are a studio page layout assistant. Respond only with compact JSON using this schema:",
    '{"plan": string, "mutations": [{"action": "add_block" | "update_block" | "remove_block", "targetId"?: string, "block"?: {"html": string, "meta"?: Record<string, any>}, "notes"?: string}]}',
    "For add/update actions, include block.html with a full HTML snippet to inject.",
    "Never include markdown or extra commentary—JSON only.",
    `User request: ${payload.userPrompt}`,
  ];

  if (payload.context?.studioTitle) {
    lines.push(`Studio title: ${payload.context.studioTitle}`);
  }

  if (payload.context?.activeLayout) {
    lines.push(`Current layout JSON: ${JSON.stringify(payload.context.activeLayout)}`);
  }

  lines.push("Remember: return valid JSON with keys plan and mutations.");

  return lines.join("\n\n");
}

