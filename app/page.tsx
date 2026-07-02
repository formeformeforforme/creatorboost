import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen px-5 py-6">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tight">
          Creator<span className="text-cyan-300">Boost</span>
        </Link>

        <div className="flex gap-3">
          <Link href="/login" className="btn btn-soft">
            Login
          </Link>
          <Link href="/dashboard" className="btn btn-primary">
            Dashboard
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl items-center gap-10 py-24 lg:grid-cols-2">
        <div>
          <div className="badge">Safe creator discovery platform</div>

          <h1 className="mt-7 text-5xl font-black leading-tight tracking-tight md:text-7xl">
            Help creators get discovered without fake engagement.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            Add your YouTube channel, discover other creators, and unlock
            visibility credits. Every 20 genuine discoveries gives your channel
            20 more chances to be shown to real users.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/login" className="btn btn-primary">
              Start Free
            </Link>
            <Link href="/dashboard" className="btn btn-soft">
              Go to Dashboard
            </Link>
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            <div className="card p-5">
              <p className="text-3xl font-black">20</p>
              <p className="muted mt-1 text-sm">Discoveries</p>
            </div>
            <div className="card p-5">
              <p className="text-3xl font-black">20</p>
              <p className="muted mt-1 text-sm">Visibility credits</p>
            </div>
            <div className="card p-5">
              <p className="text-3xl font-black">10s</p>
              <p className="muted mt-1 text-sm">Visit timer</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Today’s mission</p>
                <h2 className="text-2xl font-black">Discover 20 channels</h2>
              </div>
              <div className="rounded-2xl bg-violet-500/20 px-4 py-2 text-sm font-bold text-violet-200">
                Live
              </div>
            </div>

            {[
              "Open creator channel",
              "Watch / explore naturally",
              "Return after 10 seconds",
              "Earn visibility progress",
            ].map((item, index) => (
              <div
                key={item}
                className="mb-3 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="grid h-10 w-10 place-items-center rounded-full bg-cyan-400/15 font-black text-cyan-200">
                  {index + 1}
                </div>
                <p className="font-bold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}