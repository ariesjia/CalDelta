import "server-only";

import OpenAI from "openai";
import { z } from "zod";
import type { MealType } from "@/lib/db";
import { mealTypeLabels } from "@/lib/db";

export const promptVersion = "v1";

const analysisSchema = z.object({
  totalCalories: z.number().int().min(0).max(5000),
  foods: z
    .array(
      z.object({
        name: z.string().min(1),
        estimatedPortion: z.string().min(1),
        calories: z.number().int().min(0).max(3000),
        confidence: z.enum(["low", "medium", "high"])
      })
    )
    .min(1),
  commentary: z.string().min(1),
  targetAdvice: z.string().min(1)
});

export type MealAnalysis = z.infer<typeof analysisSchema>;

type AnalyzeMealInput = {
  mealType: MealType;
  note?: string;
  targetCalories: number;
  todayCaloriesBefore: number;
  imageBase64: string;
  imageMimeType: "image/jpeg" | "image/png" | "image/webp";
};

function openai() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export function getOpenAIModel() {
  return process.env.OPENAI_MODEL || "gpt-4.1-mini";
}

export async function analyzeMeal(input: AnalyzeMealInput) {
  const startedAt = Date.now();
  const model = getOpenAIModel();
  const client = openai();

  const response = await client.responses.create({
    model,
    text: {
      format: {
        type: "json_schema",
        name: "meal_calorie_analysis",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["totalCalories", "foods", "commentary", "targetAdvice"],
          properties: {
            totalCalories: { type: "integer", minimum: 0, maximum: 5000 },
            foods: {
              type: "array",
              minItems: 1,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["name", "estimatedPortion", "calories", "confidence"],
                properties: {
                  name: { type: "string" },
                  estimatedPortion: { type: "string" },
                  calories: { type: "integer", minimum: 0, maximum: 3000 },
                  confidence: { type: "string", enum: ["low", "medium", "high"] }
                }
              }
            },
            commentary: { type: "string" },
            targetAdvice: { type: "string" }
          }
        }
      }
    },
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text:
              "你是谨慎的营养热量估算助手。根据用户上传的餐食图片估算热量，必须说明这是估算值，不提供医疗诊断。若图片不清晰，也要给出低置信度估计。"
          }
        ]
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: [
              `餐次：${mealTypeLabels[input.mealType]}`,
              `用户备注：${input.note || "无"}`,
              `今日目标热量：${input.targetCalories} 千卡`,
              `提交前今日已摄入：${input.todayCaloriesBefore} 千卡`,
              "请识别图片中的食物、估算每项和总热量，并结合今日目标给出下一步饮食建议。"
            ].join("\n")
          },
          {
            type: "input_image",
            image_url: `data:${input.imageMimeType};base64,${input.imageBase64}`,
            detail: "auto"
          }
        ]
      }
    ]
  });

  const parsed = analysisSchema.parse(JSON.parse(response.output_text));
  return {
    analysis: parsed,
    model,
    latencyMs: Date.now() - startedAt,
    inputTokens: response.usage?.input_tokens ?? null,
    outputTokens: response.usage?.output_tokens ?? null
  };
}
