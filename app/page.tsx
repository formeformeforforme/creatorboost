import Link from "next/link";

const features = [
  {
    title: "Add your channel",
    text: "Share your YouTube channel, niche, and short description so the right creators can discover you.",
    icon: "▶",
  },
  {
    title: "Discover creators",
    text: "Explore real creator channels. Each discovery includes a simple 10-second visit flow.",
    icon: "👥",
  },
  {
    title: "Earn visibility credits",
    text: "Every 20 genuine discoveries unlocks 20 credits for your channel in the discovery feed.",
    icon: "🏆",
  },
  {
    title: "Track your growth",
    text: "Monitor discoveries, credits, progress, and lifetime exposures from one clean dashboard.",
    icon: "📈",
  },
];

const steps = [
  ["01", "Create account", "Sign up free and enter your creator profile."],
  ["02", "Add your channel", "Link your YouTube channel and describe your content."],
  ["03", "Explore 20 creators", "Open creator channels and complete genuine discoveries."],
  ["04", "Unlock 20 credits", "Your channel receives more visibility in the feed."],
];

export default function Home() {
  return (
    <main className="warm-shell">
      <nav className="navbar">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="brand-icon">⚡</div>
            <span className="text-2xl font-black tracking-tight text-slate-900">
              CreatorBoost
            </span>
          </Link>

          <div className="hidden items-center gap-3 sm:flex">
            <Link href="/login" className="btn btn-soft">
              Log in
            </Link>
            <Link href="/login" className="btn btn-primary">
              Start Free →
            </Link>
          </div>
        </div>
      </nav>

      <section className="soft-grid mx-auto max-w-7xl px-5 py-20 text-center md:py-28">
        <div className="badge mx-auto">● Built for genuine creator growth</div>

        <h1 className="mx-auto mt-8 max-w-5xl text-5xl font-black leading-tight tracking-tight text-slate-950 md:text-7xl">
          Get your channel{" "}
          <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 bg-clip-text text-transparent">
            discovered by real creators
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-3xl text-lg font-semibold leading-8 text-slate-600 md:text-xl">
          Explore creator channels, earn visibility credits, and grow through a
          genuine discovery community that helps creators find each other.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/login" className="btn btn-primary px-8">
            Start Free →
          </Link>
          <Link href="/dashboard" className="btn btn-soft px-8">
            View Dashboard →
          </Link>
        </div>

        <div className="card-strong mx-auto mt-12 flex max-w-md items-center justify-between gap-4 p-4 text-left">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-sm font-black text-white">
              TM
            </div>
            <div>
              <p className="font-black text-slate-900">
                A creator unlocked 20 credits
              </p>
              <p className="text-sm font-bold text-slate-500">
                20 discoveries completed · just now
              </p>
            </div>
          </div>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-orange-600">
            ✓
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="grid gap-5 md:grid-cols-3">
          <Stat value="12,400+" label="Creators joined" />
          <Stat value="340K+" label="Channel discoveries" />
          <Stat value="98%" label="Genuine interactions" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="text-center">
          <h2 className="text-4xl font-black text-slate-950 md:text-5xl">
            Everything you need to grow
          </h2>
          <p className="mt-4 text-lg font-semibold text-slate-600">
            A simple loop that keeps your channel visible.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="card-strong p-7">
              <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-orange-100 text-2xl">
                {feature.icon}
              </div>
              <h3 className="text-xl font-black text-slate-950">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
                {feature.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="text-center">
          <h2 className="text-4xl font-black text-slate-950 md:text-5xl">
            How it works
          </h2>
          <p className="mt-4 text-lg font-semibold text-slate-600">
            Four steps to start earning visibility.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {steps.map(([number, title, text]) => (
            <div key={number} className="card p-7">
              <p className="text-5xl font-black text-orange-500">{number}</p>
              <h3 className="mt-6 text-xl font-black text-slate-950">
                {title}
              </h3>
              <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="card-strong overflow-hidden p-6 md:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="badge">Dashboard preview</div>
              <h2 className="mt-5 text-4xl font-black text-slate-950">
                Your growth, at a glance
              </h2>
              <p className="mt-3 max-w-2xl font-semibold leading-7 text-slate-600">
                See your discoveries, credits, channel setup, and creator feed
                in one clean place.
              </p>
            </div>
            <Link href="/login" className="btn btn-primary">
              Open Dashboard →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="card bg-white/80 p-6">
              <h3 className="text-xl font-black">Your Channel</h3>
              <div className="mt-5 space-y-3">
                <div className="h-12 rounded-2xl bg-orange-50" />
                <div className="h-12 rounded-2xl bg-orange-50" />
                <div className="h-12 rounded-2xl bg-orange-50" />
                <div className="h-24 rounded-2xl bg-orange-50" />
              </div>
            </div>

            <div className="space-y-4">
              {["TechWithMike", "DesignWithSara", "FinanceFrederik"].map(
                (name, index) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-4 rounded-3xl border border-orange-100 bg-white/80 p-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 font-black text-white">
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black">{name}</p>
                        <p className="text-sm font-bold text-slate-500">
                          {80 + index * 41} visibility credits
                        </p>
                      </div>
                    </div>
                    <button className="btn btn-soft hidden sm:inline-flex">
                      Open
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-orange-100 bg-white/45 px-5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="brand-icon">⚡</div>
            <div>
              <p className="font-black text-slate-950">CreatorBoost</p>
              <p className="text-sm font-bold text-slate-500">
                Built for creator discovery, not fake engagement.
              </p>
            </div>
          </div>
          <Link href="/login" className="btn btn-primary">
            Start Free
          </Link>
        </div>
      </footer>
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card-strong p-8 text-center">
      <p className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-5xl font-black text-transparent">
        {value}
      </p>
      <p className="mt-2 font-black text-slate-600">{label}</p>
    </div>
  );
}