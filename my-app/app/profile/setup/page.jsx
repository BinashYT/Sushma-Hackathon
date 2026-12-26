"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import Toast from "@/components/ui/Toast";

export default function ProfileSetupPage() {
  const router = useRouter();
  const { t } = useT();
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.replace("/login");
        return;
      }
      setUserId(data.user.id);
      const { data: profile } = await supabase
        .from("profiles")
        .select("username,display_name,bio,avatar_url")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profile) {
        setUsername(profile.username || "");
        setDisplayName(profile.display_name || "");
        setBio(profile.bio || "");
        setAvatarUrl(profile.avatar_url || data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture || "");
      } else {
        setDisplayName(data.user.user_metadata?.display_name || data.user.user_metadata?.full_name || data.user.user_metadata?.name || "");
        setAvatarUrl(data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture || "");
      }
      setLoading(false);
    });
  }, [router]);

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(t("profile.avatarHint"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t("profile.avatarHint"));
      return;
    }
    setError("");
    setAvatarFile(file);
    setAvatarUrl(URL.createObjectURL(file));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const cleanUsername = username.trim().replace(/^@/, "").toLowerCase();
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanUsername) || !displayName.trim()) {
      setError(t("profile.completeRequired"));
      return;
    }

    setBusy(true);
    const supabase = createClient();
    let nextAvatarUrl = avatarUrl && !avatarFile ? avatarUrl : null;

    if (avatarFile) {
      const extension = avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/avatar.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, avatarFile, { upsert: true, contentType: avatarFile.type });
      if (uploadError) {
        setError(uploadError.message);
        setBusy(false);
        return;
      }
      nextAvatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        username: cleanUsername,
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar_url: nextAvatarUrl,
        setup_completed: true,
      })
      .eq("id", userId);

    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }

    setBusy(false);
    setToast(t("profile.saved"));
    window.setTimeout(() => router.push(`/profile/${encodeURIComponent(cleanUsername)}`), 450);
  }

  if (loading) {
    return <div className="mx-auto max-w-2xl px-4 py-14"><div className="h-96 animate-pulse rounded-[24px] bg-[#EEE7DF]" /></div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <div className="mb-7">
        <p className="font-bold text-[#DC143C]">{t("profile.setup")}</p>
        <h1 className="mt-1 text-3xl font-bold text-[#003893]">{t("profile.title")}</h1>
        <p className="mt-2 text-sm leading-6 text-[#68737F]">{t("profile.description")}</p>
      </div>
      <form onSubmit={submit} className="grid gap-5 rounded-[24px] border border-[#E8DED5] bg-white p-5 shadow-[0_14px_36px_rgba(72,58,45,.07)] md:p-8">
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => fileRef.current?.click()} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-[#EEF3FF] bg-[#F3EDF4] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#003893]" aria-label={t("profile.avatar")}>
            {avatarUrl ? <img src={avatarUrl} alt={t("profile.avatar")} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-3xl text-[#6E4B73]" aria-hidden="true">+</span>}
          </button>
          <div>
            <b className="block text-sm">{t("profile.avatar")}</b>
            <small className="mt-1 block leading-5 text-[#68737F]">{t("profile.avatarHint")}</small>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseAvatar} className="hidden" />
          </div>
        </div>
        <label className="grid gap-2 text-sm font-bold">
          {t("profile.username")}
          <div className="flex items-center rounded-xl border border-[#DDD3C8] bg-[#FFFDFB] focus-within:border-[#003893]">
            <span className="pl-4 text-[#68737F]">@</span>
            <input value={username} onChange={event => setUsername(event.target.value)} required pattern="[A-Za-z0-9_]{3,30}" minLength={3} maxLength={30} className="min-h-12 min-w-0 flex-1 bg-transparent px-2 font-normal outline-none" />
          </div>
          <small className="font-normal leading-5 text-[#68737F]">{t("profile.usernameHint")}</small>
        </label>
        <label className="grid gap-2 text-sm font-bold">
          {t("profile.displayName")}
          <input value={displayName} onChange={event => setDisplayName(event.target.value)} required maxLength={60} className="min-h-12 rounded-xl border border-[#DDD3C8] bg-[#FFFDFB] px-4 font-normal outline-none focus:border-[#003893]" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          {t("profile.bio")}
          <textarea value={bio} onChange={event => setBio(event.target.value)} maxLength={240} rows={4} className="rounded-xl border border-[#DDD3C8] bg-[#FFFDFB] px-4 py-3 font-normal outline-none focus:border-[#003893]" />
        </label>
        <button disabled={busy} className="min-h-12 rounded-full bg-[#DC143C] px-6 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? t("profile.saving") : t("profile.save")}
        </button>
      </form>
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
