export interface CreateTalkingHeadVideoParams {
  imageUrl: string;
  audioUrl: string;
  script: string;
}

export interface CreateTalkingHeadVideoResult {
  videoUrl: string;
  providerJobId?: string;
}

/**
 * Abstraction over any third-party avatar / video provider (e.g. D-ID, HeyGen).
 * Plug your provider's REST API here.
 */
export class AvatarProviderClient {
  private apiKey: string | undefined;
  private baseUrl: string | undefined;

  constructor() {
    this.apiKey = process.env.AVATAR_API_KEY;
    // D-ID base URL by default; can be overridden via env
    this.baseUrl = process.env.AVATAR_API_BASE_URL ?? "https://api.d-id.com";
  }

  private get headers() {
    if (!this.apiKey) {
      throw new Error("AVATAR_API_KEY is not configured");
    }
    if (!this.baseUrl) {
      throw new Error("AVATAR_API_BASE_URL is not configured");
    }

    // D-ID uses HTTP Basic auth with the API key as username
    const basicToken = Buffer.from(`${this.apiKey}:`).toString("base64");

    return {
      "Content-Type": "application/json",
      Authorization: `Basic ${basicToken}`,
    };
  }

  /**
   * For now, returns a placeholder URL so you can build the rest of the flow.
   * Replace this with real calls to your chosen avatar provider.
   */
  async createTalkingHeadVideo(
    params: CreateTalkingHeadVideoParams
  ): Promise<CreateTalkingHeadVideoResult> {
    if (!this.apiKey || !this.baseUrl) {
      console.warn(
        "Avatar provider env vars not set – returning placeholder video URL."
      );
      return {
        videoUrl: "/placeholder-video.mp4",
      };
    }

    // D-ID `talks` endpoint – see https://docs.d-id.com/
    const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}/talks`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        source_url: params.imageUrl,
        script: {
          type: "audio",
          audio_url: params.audioUrl,
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Avatar provider failed: ${res.status} ${text}`);
    }

    const json: any = await res.json();
    // Depending on your D-ID plan, you may receive an immediate result_url
    // or an async job that you must poll. Here we support both.
    const videoUrl: string | undefined =
      json.result_url ?? json.video_url ?? json.url;
    const providerJobId: string | undefined = json.id;

    if (!videoUrl && !providerJobId) {
      throw new Error("Avatar provider did not return video URL or job id");
    }

    // If only job id is present, you'd usually implement a polling endpoint
    // to fetch the final video URL. For simplicity we just return what we have.
    return {
      videoUrl: videoUrl ?? "",
      providerJobId,
    };
  }
}

export const avatarProviderClient = new AvatarProviderClient();


