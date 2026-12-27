"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function InboxPage() {
  const supabase = useMemo(() => createClient(), []);
  const { t } = useT();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let channel;
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setNotifications(data || []);
      setLoading(false);

      const channelName = `inbox-${user.id}-${crypto.randomUUID()}`;
      channel = supabase.channel(channelName);
      channel.on("postgres_changes", {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        }, ({ new: notification }) => {
          setNotifications((items) => [notification, ...items.filter((item) => item.id !== notification.id)]);
        });
      channel.subscribe();
    }
    load();
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function markAllRead() {
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const now = new Date().toISOString();
      await supabase
        .from("notifications")
        .update({ read_at: now })
        .eq("user_id", user.id)
        .is("read_at", null);
      setNotifications((items) => items.map((item) => item.read_at ? item : { ...item, read_at: now }));
    }
    setBusy(false);
  }

  async function openNotification(notification) {
    if (!notification.read_at) {
      await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", notification.id);
      setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item));
    }
  }

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#DC143C]">{t("notifications.eyebrow")}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#17253A]">{t("notifications.title")}</h1>
        </div>
        {unreadCount > 0 && (
          <button type="button" onClick={markAllRead} disabled={busy} className="button-ocean min-h-11 px-4 text-sm font-bold disabled:opacity-60">
            {t("notifications.markAllRead")}
          </button>
        )}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E8DED5] bg-white p-8 text-center text-[#68737F]">{t("common.loading")}</div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DED5] bg-white p-10 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#EEF3FF] text-2xl">⌂</div>
          <h2 className="mt-4 text-lg font-bold">{t("notifications.empty")}</h2>
          <p className="mt-2 text-sm text-[#68737F]">{t("notifications.emptyDesc")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Link
              key={notification.id}
              href={notification.href || "/feed"}
              onClick={() => openNotification(notification)}
              className={`block rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(72,58,45,.08)] ${
                notification.read_at
                  ? "border-[#E8DED5] bg-white"
                  : "border-[#BFD0EE] bg-[#F3F7FF]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.read_at ? "bg-[#CCC2B7]" : "bg-[#003893]"}`} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold text-[#17253A]">{notification.title}</h2>
                  {notification.body && <p className="mt-1 text-sm leading-6 text-[#68737F]">{notification.body}</p>}
                  <time className="mt-2 block text-xs font-semibold text-[#8A7F75]" dateTime={notification.created_at}>
                    {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(notification.created_at))}
                  </time>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
