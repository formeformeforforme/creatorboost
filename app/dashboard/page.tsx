"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Channel = {
  id: string;
  user_id: string;
  channel_name: string;
  channel_url: string;
  category: string;
  description: string;
  tasks_completed: number;
  visibility_credits: number;
  lifetime_exposures: number;
  is_active: boolean;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [myChannel, setMyChannel] = useState<Channel | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);

  const [channelName, setChannelName] = useState("");
  const [channelUrl, setChannelUrl] = useState("");
  const [category, setCategory] = useState("Education");
  const [description, setDescription] = useState("");

  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [seconds, setSeconds] = useState(0);

  const [loading, setLoading] = useState(true);
  const [savingChannel, setSavingChannel] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [notice, setNotice] = useState("");

  const cycleProgress = myChannel ? myChannel.tasks_completed % 20 : 0;
  const remainingToBoost = myChannel ? 20 - cycleProgress : 20;

  const progressPercent = useMemo(() => {
    if (!myChannel) return 0;
    return (cycleProgress / 20) * 100;
  }, [myChannel, cycleProgress]);

  useEffect(() => {
    boot();
  }, []);

  useEffect(() => {
    if (!activeChannel || seconds <= 0) return;

    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeChannel, seconds]);

  async function boot() {
    setLoading(true);

    const { data } = await supabase.auth.getSession();

    if (!data.session?.user) {
      router.push("/login");
      return;
    }

    setUserId(data.session.user.id);
    await loadEverything(data.session.user.id);
    setLoading(false);
  }

  async function loadEverything(uid: string) {
    const { data: ownChannel } = await supabase
      .from("channels")
      .select("*")
      .eq("user_id", uid)
      .maybeSingle();

    setMyChannel(ownChannel as Channel | null);

    if (ownChannel) {
      setChannelName(ownChannel.channel_name);
      setChannelUrl(ownChannel.channel_url);
      setCategory(ownChannel.category || "Education");
      setDescription(ownChannel.description || "");
    }

    const { data: completedTasks } = await supabase
      .from("channel_tasks")
      .select("channel_id")
      .eq("viewer_id", uid);

    const completedIds = new Set(
      (completedTasks || []).map((task) => task.channel_id)
    );

    const { data: availableChannels } = await supabase
      .from("channels")
      .select("*")
      .neq("user_id", uid)
      .eq("is_active", true)
      .gt("visibility_credits", 0)
      .order("visibility_credits", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(50);

    const filtered = (availableChannels || []).filter(
      (channel) => !completedIds.has(channel.id)
    );

    setChannels(filtered as Channel[]);
  }

  async function saveChannel(e: React.FormEvent) {
    e.preventDefault();

    if (!userId) return;

    setSavingChannel(true);
    setNotice("");

    const cleanUrl = channelUrl.trim();

    if (
      !cleanUrl.startsWith("https://youtube.com/") &&
      !cleanUrl.startsWith("https://www.youtube.com/") &&
      !cleanUrl.startsWith("https://youtu.be/")
    ) {
      setNotice("Please enter a valid YouTube channel URL.");
      setSavingChannel(false);
      return;
    }

    try {
      if (myChannel) {
        const { error } = await supabase
          .from("channels")
          .update({
            channel_name: channelName.trim(),
            channel_url: cleanUrl,
            category,
            description: description.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", myChannel.id);

        if (error) throw error;

        setNotice("Channel updated successfully.");
      } else {
        const { error } = await supabase.from("channels").insert({
          user_id: userId,
          channel_name: channelName.trim(),
          channel_url: cleanUrl,
          category,
          description: description.trim(),
        });

        if (error) throw error;

        setNotice("Channel added. You received starter visibility credits.");
      }

      await loadEverything(userId);
    } catch (err) {
      const error = err as Error;
      setNotice(error.message);
    } finally {
      setSavingChannel(false);
    }
  }

  function openChannel(channel: Channel) {
    setActiveChannel(channel);
    setSeconds(10);
    setNotice("");
    window.open(channel.channel_url, "_blank", "noopener,noreferrer");
  }

  async function completeDiscovery() {
    if (!activeChannel || !userId) return;

    setCompleting(true);
    setNotice("");

    try {
      const { data, error } = await supabase.rpc(
        "complete_channel_discovery",
        {
          p_channel_id: activeChannel.id,
        }
      );

      if (error) throw error;

      const bonusCredits = data?.bonus_credits || 0;

      if (bonusCredits > 0) {
        setNotice(
          "Amazing. You completed 20 discoveries and unlocked 20 visibility credits."
        );
      } else {
        setNotice("Discovery completed. Your progress increased by 1.");
      }

      setActiveChannel(null);
      setSeconds(0);
      await loadEverything(userId);
    } catch (err) {
      const error = err as Error;
      setNotice(error.message);
    } finally {
      setCompleting(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="warm-shell grid min-h-screen place-items-center px-5">
        <div className="card-strong p-8 text-center">
          <div className="brand-icon mx-auto">⚡</div>
          <h1 className="mt-6 text-3xl font-black text-slate-950">
            Loading CreatorBoost
          </h1>
          <p className="mt-2 font-bold text-slate-500">
            Preparing your dashboard.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="warm-shell min-h-screen">
      <nav className="navbar">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-3"
          >
            <div className="brand-icon">⚡</div>
            <span className="text-2xl font-black tracking-tight text-slate-950">
              CreatorBoost
            </span>
          </button>

          <button onClick={logout} className="btn btn-soft">
            Sign out
          </button>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div>
          <div className="badge">Creator dashboard</div>
          <h1 className="mt-5 text-5xl font-black tracking-tight text-slate-950">
            Dashboard
          </h1>
          <p className="mt-3 text-lg font-bold text-slate-600">
            Manage your channel and explore creators to earn visibility credits.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          <StatCard
            icon="👁"
            label="Discoveries"
            value={myChannel ? String(myChannel.tasks_completed) : "0"}
          />
          <StatCard
            icon="📈"
            label="Progress"
            value={`${cycleProgress}/20`}
          />
          <StatCard
            icon="🏆"
            label="Visibility Credits"
            value={myChannel ? String(myChannel.visibility_credits) : "0"}
          />
          <StatCard
            icon="📊"
            label="Lifetime Exposures"
            value={myChannel ? String(myChannel.lifetime_exposures) : "0"}
          />
        </div>

        {notice && (
          <div className="mt-6 rounded-3xl border border-orange-200 bg-orange-50 p-5 font-black text-orange-900">
            {notice}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.6fr]">
          <aside className="space-y-6">
            <div className="card-strong p-6">
              <div className="flex items-center gap-2">
                <span className="text-orange-500">▶</span>
                <h2 className="text-2xl font-black text-slate-950">
                  Your Channel
                </h2>
              </div>

              <p className="mt-2 font-bold text-slate-500">
                Add your channel to start earning visibility.
              </p>

              <form onSubmit={saveChannel} className="mt-6 space-y-4">
                <input
                  className="input"
                  placeholder="Channel name"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  required
                />

                <input
                  className="input"
                  placeholder="https://youtube.com/c/yourchannel"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  required
                />

                <select
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Education</option>
                  <option>Gaming</option>
                  <option>Vlog</option>
                  <option>Tech</option>
                  <option>Music</option>
                  <option>Comedy</option>
                  <option>Business</option>
                  <option>Finance</option>
                  <option>Design</option>
                  <option>Lifestyle</option>
                  <option>Other</option>
                </select>

                <textarea
                  className="input min-h-28 resize-none"
                  placeholder="Short description of your content..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <button
                  className="btn btn-primary w-full"
                  disabled={savingChannel}
                  type="submit"
                >
                  {savingChannel
                    ? "Saving..."
                    : myChannel
                      ? "✓ Update Channel"
                      : "✓ Save Channel"}
                </button>
              </form>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-2">
                <span className="text-orange-500">↗</span>
                <h2 className="text-2xl font-black text-slate-950">
                  Discovery Progress
                </h2>
              </div>

              <p className="mt-3 font-bold leading-7 text-slate-600">
                Explore 20 channels to unlock your next visibility boost.
              </p>

              <div className="mt-6 flex items-center justify-between text-sm font-black text-slate-600">
                <span>Progress to next boost</span>
                <span>{cycleProgress}/20</span>
              </div>

              <div className="progress-track mt-3">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="mt-6 rounded-3xl border border-orange-100 bg-white/60 p-6 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-orange-600">
                  👁
                </div>
                <p className="mt-4 font-black text-slate-800">
                  {myChannel && myChannel.tasks_completed > 0
                    ? `${remainingToBoost} discoveries to next boost`
                    : "No discoveries yet"}
                </p>
                <p className="mt-2 text-sm font-bold text-slate-500">
                  Explore creator channels in the feed.
                </p>
              </div>
            </div>
          </aside>

          <section className="card-strong p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h2 className="text-3xl font-black text-slate-950">
                  Discover Creators
                </h2>
                <p className="mt-2 font-bold text-slate-500">
                  Explore channels — earn visibility for yours.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <span className="badge">
                  {channels.length} available
                </span>
                <button
                  onClick={() => userId && loadEverything(userId)}
                  className="btn btn-soft"
                >
                  Refresh
                </button>
              </div>
            </div>

            {!myChannel && (
              <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-7">
                <h3 className="text-2xl font-black text-amber-900">
                  Add your channel first
                </h3>
                <p className="mt-2 font-bold leading-7 text-amber-800/80">
                  You need to add your own channel before discovering other
                  creators.
                </p>
              </div>
            )}

            {myChannel && channels.length === 0 && (
              <div className="mt-8 rounded-3xl border border-orange-100 bg-white/65 p-8 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-orange-100 text-2xl">
                  ✨
                </div>
                <h3 className="mt-5 text-2xl font-black text-slate-950">
                  No creators available now
                </h3>
                <p className="mt-2 font-bold text-slate-500">
                  Add more users/channels or wait until creators have visibility
                  credits.
                </p>
              </div>
            )}

            <div className="mt-8 grid gap-4">
              {myChannel &&
                channels.map((channel) => (
                  <CreatorCard
                    key={channel.id}
                    channel={channel}
                    activeChannel={activeChannel}
                    seconds={seconds}
                    completing={completing}
                    openChannel={openChannel}
                    completeDiscovery={completeDiscovery}
                  />
                ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="card-strong p-6">
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 text-xl">
        {icon}
      </div>
      <p className="text-sm font-black uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-4xl font-black text-orange-500">{value}</p>
    </div>
  );
}

function CreatorCard({
  channel,
  activeChannel,
  seconds,
  completing,
  openChannel,
  completeDiscovery,
}: {
  channel: Channel;
  activeChannel: Channel | null;
  seconds: number;
  completing: boolean;
  openChannel: (channel: Channel) => void;
  completeDiscovery: () => void;
}) {
  const isActive = activeChannel?.id === channel.id;

  return (
    <div
      className={`rounded-3xl border bg-white/70 p-5 transition hover:-translate-y-0.5 hover:shadow-xl ${
        isActive
          ? "border-orange-300 shadow-lg shadow-orange-100"
          : "border-orange-100"
      }`}
    >
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="flex gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-lg font-black text-white">
            {getInitials(channel.channel_name)}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-2xl font-black text-slate-950">
                {channel.channel_name}
              </h3>
              <span className="badge badge-purple">{channel.category}</span>
            </div>

            <p className="mt-2 max-w-2xl font-bold leading-7 text-slate-600">
              {channel.description || "No description added yet."}
            </p>

            <p className="mt-3 text-sm font-black text-orange-600">
              ☆ {channel.visibility_credits} visibility credits
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:min-w-48">
          <button onClick={() => openChannel(channel)} className="btn btn-soft">
            ↗ Open Channel
          </button>

          {isActive && (
            <button
              onClick={completeDiscovery}
              disabled={seconds > 0 || completing}
              className="btn btn-primary"
            >
              {seconds > 0
                ? `Wait ${seconds}s`
                : completing
                  ? "Completing..."
                  : "✓ I explored it"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(" ").filter(Boolean);

  if (parts.length === 0) return "CB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}