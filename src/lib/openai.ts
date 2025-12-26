export type ScriptTone = "friendly" | "professional" | "playful";

export interface GenerateScriptParams {
  productName: string;
  targetAudience: string;
  marketingAngle: string;
  durationSeconds?: number;
  tone?: ScriptTone;
}

export interface GenerateScriptResult {
  script: string;
}

export interface GenerateTTSParams {
  script: string;
  voiceId?: string;
}

export interface GenerateTTSResult {
  audioUrl: string;
}

/**
 * Thin wrapper around OpenAI (or compatible) APIs.
 * Implementation is environment-driven so we can swap in any provider.
 */
export class OpenAIClient {
  private apiKey: string | undefined;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
  }

  private get headers() {
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  async generateScript(params: GenerateScriptParams): Promise<GenerateScriptResult> {
    const duration = params.durationSeconds ?? 30;
    const tone = params.tone ?? "friendly";

    const prompt = `
You are a world-class direct-response video marketer.
Write a concise talking-head video script for a marketing/ad video.

Requirements:
- Product: ${params.productName}
- Target audience: ${params.targetAudience}
- Marketing angle: ${params.marketingAngle}
- Duration: about ${duration} seconds when read aloud
- Tone: ${tone}

Constraints:
- Use first person, as if you are the person in the video.
- Make it clear, engaging, and focused on a single call-to-action at the end.
- Do NOT add any stage directions or scene descriptions, only spoken dialogue.
`.trim();

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content:
              "You write short, tightly-focused spoken scripts for marketing videos. Only output what the actor says.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 400,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI script generation failed: ${res.status} ${text}`);
    }

    const json: any = await res.json();
    const script = json.choices?.[0]?.message?.content?.trim();

    if (!script) {
      throw new Error("OpenAI did not return a script");
    }

    return { script };
  }

  /**
   * Uses OpenAI's `tts-1` model to generate speech audio and returns
   * a data: URL that the frontend can play/download.
   * In a production system, you'd typically upload this to object storage
   * (e.g. Cloudflare R2 / S3) and return a signed URL instead.
   */
  async generateTTS(params: GenerateTTSParams): Promise<GenerateTTSResult> {
    const model = process.env.OPENAI_TTS_MODEL ?? "tts-1";
    const voice = params.voiceId ?? process.env.OPENAI_TTS_VOICE ?? "alloy";

    const res = await fetch(`${this.baseUrl.replace(/\/v1$/, "")}/audio/speech`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        model,
        voice,
        input: params.script,
        format: "mp3",
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI TTS failed: ${res.status} ${text}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const audioUrl = `data:audio/mpeg;base64,${base64}`;

    return { audioUrl };
  }
}

export const openaiClient = new OpenAIClient();


