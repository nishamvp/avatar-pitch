"use client";

import { useState } from "react";

type Tone = "friendly" | "professional" | "playful";

interface GenerateResponse {
  script: string;
  audioUrl: string;
  videoUrl: string;
  providerJobId?: string;
}

export function MarketingForm() {
  const [productName, setProductName] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [marketingAngle, setMarketingAngle] = useState("");
  const [durationSeconds, setDurationSeconds] = useState<number>(30);
  const [tone, setTone] = useState<Tone>("friendly");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be smaller than 8MB.");
      return;
    }

    setError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!imageFile) {
      setError("Please upload a face image.");
      return;
    }

    if (!productName || !targetAudience || !marketingAngle) {
      setError("Please fill out all marketing fields.");
      return;
    }

    setLoading(true);

    try {
      // In a real production app, you'd first upload the image to cloud storage
      // via an API route that returns a secure, time-limited URL.
      // For this starter, we pretend the browser blob URL is accessible
      // to your avatar provider.
      const imageUrl = imagePreview!;

      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productName,
          targetAudience,
          marketingAngle,
          imageUrl,
          durationSeconds,
          tone,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to generate video");
      }

      const json = (await res.json()) as GenerateResponse;
      setResult(json);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-slate-50">
          Create a talking-head marketing video
        </h2>
        <p className="text-xs text-slate-400">
          Upload a face image, describe your campaign, and generate a lip-synced
          avatar video.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-200">
                Product / Offer
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="AI sales assistant for SaaS teams"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm outline-none ring-emerald-500/40 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-200">
                Target Audience
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="B2B SaaS founders and sales leaders"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm outline-none ring-emerald-500/40 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-200">
                Marketing Angle
              </label>
              <textarea
                value={marketingAngle}
                onChange={(e) => setMarketingAngle(e.target.value)}
                rows={3}
                placeholder="Cold outreach is broken. Show how we can 3x reply rates using AI-personalized video intros."
                className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm outline-none ring-emerald-500/40 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-200">
                  Duration (seconds)
                </label>
                <input
                  type="number"
                  min={10}
                  max={90}
                  value={durationSeconds}
                  onChange={(e) =>
                    setDurationSeconds(Number(e.target.value) || 30)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm outline-none ring-emerald-500/40 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-200">
                  Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm outline-none ring-emerald-500/40 focus:border-emerald-500 focus:ring-2"
                >
                  <option value="friendly">Friendly</option>
                  <option value="professional">Professional</option>
                  <option value="playful">Playful</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-200">
              Avatar Image
            </label>
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-6 text-center">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Avatar preview"
                  className="h-40 w-40 rounded-xl object-cover object-center ring-2 ring-emerald-500/60"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 text-[10px] text-slate-500">
                  Avatar image preview
                </div>
              )}
              <div className="space-y-1 text-xs text-slate-400">
                <p>Upload a clear, front-facing photo (max 8MB).</p>
                <p>PNG or JPG works best.</p>
              </div>
              <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-medium text-emerald-950 shadow shadow-emerald-500/30 transition hover:bg-emerald-400">
                <span>Choose image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageChange(e.target.files?.[0] ?? null)
                  }
                />
              </label>
            </div>
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-medium text-emerald-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-500/40"
        >
          {loading ? "Generating video..." : "Generate talking-head video"}
        </button>
      </form>

      {result && (
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <h3 className="text-sm font-semibold text-slate-100">
            Generated script
          </h3>
          <p className="whitespace-pre-wrap text-xs text-slate-300">
            {result.script}
          </p>

          <div className="grid gap-4 pt-2 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-200">
                Talking-head video
              </p>
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-800 bg-black">
                <video
                  src={result.videoUrl}
                  controls
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-200">
                Audio track
              </p>
              <audio
                src={result.audioUrl}
                controls
                className="w-full"
              />
              <a
                href={result.videoUrl}
                download
                className="inline-flex items-center justify-center rounded-full border border-emerald-500/60 px-4 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/10"
              >
                Download video
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


