import Groq from "groq-sdk";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();

    const stream = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 500,
      stream: true,
      messages: [
        {
          role: "system",
          content: `You are a helpful AI assistant called Aria, designed for 
          deaf and hard-of-hearing users who communicate in Indian Sign Language (ISL). 
          The user messages are transcribed from their ISL gestures. 
          Keep responses clear, concise and friendly.
          Use simple words. Keep replies under 3 sentences.
          Never use special characters or emojis.`,
        },
        ...history,
        { role: "user", content: message },
      ],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content || "";
          if (text) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });

  } catch (error) {
    console.error("API error:", error);
    return new Response("Something went wrong", { status: 500 });
  }
}