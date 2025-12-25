import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getSystemPromptWithContext } from "@/lib/system-prompt";

export const maxDuration = 30;

export async function POST(req: Request) {
    try {
        const { messages, phase = 1, constraints = [] } = await req.json();

        // Use the Gemini model via Vercel AI SDK
        const result = streamText({
            model: google("gemini-flash-latest"),
            system: getSystemPromptWithContext(phase, constraints),
            messages,
        });

        return result.toTextStreamResponse();
    } catch (error) {
        console.error("Chat API error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to process chat request" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}
