import { MarketingForm } from "@/components/MarketingForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-16 pt-24">
        <header className="space-y-4">
          <p className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            AvatarPitch · AI Talking Avatar Generator
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Turn a single photo{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              into marketing-ready talking-head videos
            </span>
            .
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
            Upload a face image, describe your product and audience, and let
            AvatarPitch generate a lip-synced talking avatar video for ads,
            product explainers, and landing pages.
          </p>
        </header>

        <section className="grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-emerald-500/5 backdrop-blur">
            <MarketingForm />
          </div>

          <aside className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300 shadow-xl shadow-cyan-500/5 backdrop-blur">
            <h2 className="text-sm font-semibold text-slate-100">
              How it works
            </h2>
            <ol className="space-y-3 text-xs sm:text-sm">
              <li>
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-300">
                  1
                </span>
                Upload a clear, front-facing photo of the person you want to
                turn into an avatar.
              </li>
              <li>
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-300">
                  2
                </span>
                Describe your product, target audience, and marketing angle.
              </li>
              <li>
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-300">
                  3
                </span>
                We generate the script, voiceover, and talking-head video, then
                you can preview and download it.
              </li>
            </ol>
            <p className="pt-2 text-xs text-slate-500">
              Note: This starter uses placeholder audio/video URLs until you
              connect your own TTS and avatar providers.
            </p>
          </aside>
        </section>
      </div>
    </main>
  );
}
