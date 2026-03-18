import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16",
});

export async function POST(req: NextRequest) {
  try {
    const { notes } = await req.json();

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a meeting summarizer. Analyze meeting notes and provide a JSON response with:
- overview: brief 2-3 sentence summary
- keyPoints: array of 3-5 main takeaways
- actionItems: array of {task, owner, deadline} for tasks mentioned
- decisions: array of decisions made

Be concise and extract actionable information.` },
        { role: "user", content: `Summarize this meeting:\n\n${notes}` }
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    let summary;
    try {
      const content = completion.choices[0]?.message?.content || "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        summary = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch {
      summary = {
        overview: "Could not generate summary",
        keyPoints: [],
        actionItems: [],
        decisions: []
      };
    }

    return NextResponse.json({ summary });
  } catch (error: any) {
    console.error("Summarize error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
