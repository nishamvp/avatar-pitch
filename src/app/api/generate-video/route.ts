import { NextRequest, NextResponse } from "next/server";
import { openaiClient } from "@/lib/openai";
import { avatarProviderClient } from "@/lib/avatarProvider";

interface GenerateVideoRequestBody {
  productName: string;
  targetAudience: string;
  marketingAngle: string;
  imageUrl: string;
  durationSeconds?: number;
  tone?: "friendly" | "professional" | "playful";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateVideoRequestBody;

    if (
      !body.productName ||
      !body.targetAudience ||
      !body.marketingAngle ||
      !body.imageUrl
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for") ??
      req.ip ??
      "unknown";
    console.log("Generate video request from", ip);

    // 1) Generate script via LLM
    const { script } = await openaiClient.generateScript({
      productName: body.productName,
      targetAudience: body.targetAudience,
      marketingAngle: body.marketingAngle,
      durationSeconds: body.durationSeconds,
      tone: body.tone,
    });

    // 2) Turn script into audio (TTS)
    const { audioUrl } = await openaiClient.generateTTS({
      script,
    });

    // 3) Ask avatar provider to create a talking-head video
    const { videoUrl, providerJobId } =
      await avatarProviderClient.createTalkingHeadVideo({
        imageUrl: body.imageUrl,
        audioUrl,
        script,
      });

    return NextResponse.json({
      script,
      audioUrl,
      videoUrl,
      providerJobId,
    });
  } catch (err: any) {
    console.error("Error in /api/generate-video", err);
    return NextResponse.json(
      {
        error: "Failed to generate video",
        details:
          process.env.NODE_ENV === "development"
            ? String(err?.message ?? err)
            : undefined,
      },
      { status: 500 }
    );
  }
}


