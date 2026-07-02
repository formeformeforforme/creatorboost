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

  const completedInCycle = myChannel ? myChannel.tasks_completed % 20 : 0;
  const remainingToBoost = myChannel
    ? completedInCycle === 0 && myChannel.tasks_completed > 0
      ? 20
      : 20 - completedInCycle
    : 20;

  const progressPercent = useMemo(() => {
    if (!myChannel) return 0;
    const value = myChannel.tasks_completed % 20;
    return ((value === 0 && myChannel.tasks_completed > 0 ? 20 : value) / 20) * 100;
  }, [myChannel]);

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

        setNotice("Channel added. You received 3 starter visibility credits.");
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
          "Great. You completed 20 discoveries and unlocked 20 new visibility credits."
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
      <main className="grid min-h-screen place-items-center px-5">
        <div className="card p-8 text-center">
          <h1 className="text-3xl font-black">Loading CreatorBoost...</h1>
          <p className="muted mt-2">Preparing your dashboard.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-6">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <button
          onClick={() => router.push("/")}
          className="text-left text-2xl font-black tracking-tight"
        >
          Creator<span className="text-cyan-300">Boost</span>
        </button>

        <button onClick={logout} className="btn btn-soft">
          Logout
        </button>
      </nav>

      <section className="mx-auto mt-10 grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <aside className="space-y-6">
          <div className="card p-6">
            <div className="badge">Your channel setup</div>

            <h1 className="mt-5 text-3xl font-black">
              {myChannel ? "Manage your channel" : "Add your channel"}
            </h1>

            <p className="muted mt-2 text-sm leading-6">
              Add your real YouTube channel. Your channel gets starter credits,
              then more visibility after every 20 genuine discoveries.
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
                placeholder="YouTube channel URL"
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
                <option>Other</option>
              </select>

              <textarea
                className="input min-h-28 resize-none"
                placeholder="Short description of your channel"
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
                    ? "Update Channel"
                    : "Add Channel"}
              </button>
            </form>
          </div>

          {myChannel && (
            <div className="card p-6">
              <h2 className="text-2xl font-black">Your progress</h2>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat
                  label="Completed"
                  value={myChannel.tasks_completed.toString()}
                />
                <Stat
                  label="Credits"
                  value={myChannel.visibility_credits.toString()}
                />
                <Stat
                  label="Exposures"
                  value={myChannel.lifetime_exposures.toString()}
                />
                <Stat label="Next boost" value={`${remainingToBoost}`} />
              </div>

              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-bold">20-discovery cycle</span>
                  <span className="text-slate-300">
                    {myChannel.tasks_completed % 20}/20
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <p className="muted mt-3 text-sm">
                  Complete 20 discoveries to unlock 20 extra visibility credits.
                </p>
              </div>
            </div>
          )}

          {notice && (
            <div className="card border-cyan-300/20 p-5 text-sm font-bold text-cyan-100">
              {notice}
            </div>
          )}
        </aside>

        <section className="card p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="badge">Discovery feed</div>
              <h2 className="mt-4 text-4xl font-black">
                Explore creator channels
              </h2>
              <p className="muted mt-2 max-w-2xl">
                Open a channel, explore it naturally, come back after 10
                seconds, then mark the discovery as completed.
              </p>
            </div>

            <button
              onClick={() => userId && loadEverything(userId)}
              className="btn btn-soft"
            >
              Refresh
            </button>
          </div>

          {!myChannel && (
            <div className="mt-8 rounded-3xl border border-amber-300/20 bg-amber-300/10 p-6">
              <h3 className="text-xl font-black text-amber-100">
                Add your channel first
              </h3>
              <p className="mt-2 text-sm leading-6 text-amber-50/80">
                You need to add your own channel before discovering other
                creators.
              </p>
            </div>
          )}

          {myChannel && channels.length === 0 && (
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
              <h3 className="text-2xl font-black">No channels available now</h3>
              <p className="muted mt-2">
                Add more users/channels or wait until other creators have
                visibility credits.
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-4">
            {myChannel &&
              channels.map((channel) => (
                <div
                  key={channel.id}
                  className="rounded-3xl border border-white/10 bg-slate-950/45 p-5"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <span className="badge">{channel.category}</span>
                        <span className="badge">
                          {channel.visibility_credits} credits
                        </span>
                      </div>

                      <h3 className="mt-4 text-2xl font-black">
                        {channel.channel_name}
                      </h3>

                      <p className="muted mt-2 max-w-2xl text-sm leading-6">
                        {channel.description || "No description added yet."}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 md:min-w-48">
                      <button
                        onClick={() => openChannel(channel)}
                        className="btn btn-primary"
                      >
                        Open Channel
                      </button>

                      {activeChannel?.id === channel.id && (
                        <button
                          onClick={completeDiscovery}
                          disabled={seconds > 0 || completing}
                          className="btn btn-soft disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {seconds > 0
                            ? `Wait ${seconds}s`
                            : completing
                              ? "Completing..."
                              : "I explored it"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-3xl font-black">{value}</p>
      <p className="muted mt-1 text-sm">{label}</p>
    </div>
  );
}