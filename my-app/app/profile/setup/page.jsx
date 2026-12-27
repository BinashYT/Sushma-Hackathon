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
  const [identityFile, setIdentityFile] = useState(null);
  const [identityBackFile, setIdentityBackFile] = useState(null);
  const [identityType, setIdentityType] = useState("citizenship");
  const [identityVerification, setIdentityVerification] = useState(null);
  const [identityBusy, setIdentityBusy] = useState(false);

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
      const { data: verificationRows } = await supabase.rpc("get_own_identity_status");
      const verification = Array.isArray(verificationRows) ? verificationRows[0] : verificationRows;
      setIdentityVerification(verification || null);
      if (verification?.document_type) setIdentityType(verification.document_type);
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

  async function submitIdentityVerification(event) {
    event.preventDefault();
    setError("");
    setToast("");

    if (!identityFile) {
      setError(t("identity.documentRequired"));
      return;
    }
    if (
      ["citizenship", "license"].includes(identityType) &&
      !identityBackFile
    ) {
      setError(t("identity.backDocumentRequired"));
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(identityFile.type)) {
      setError(t("identity.documentFormat"));
      return;
    }
    if (identityFile.size > 10 * 1024 * 1024) {
      setError(t("identity.documentSize"));
      return;
    }

    setIdentityBusy(true);
    const supabase = createClient();
    const extension = identityFile.name.split(".").pop()?.toLowerCase() || "pdf";
    const path = `${userId}/${identityType}-${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("identity-documents")
      .upload(path, identityFile, {
        upsert: false,
        contentType: identityFile.type,
      });
    if (uploadError) {
      setError(uploadError.message);
      setIdentityBusy(false);
      return;
    }

    let backPath = null;
    if (["citizenship", "license"].includes(identityType) && identityBackFile) {
      if (
        !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(identityBackFile.type) ||
        identityBackFile.size > 10 * 1024 * 1024
      ) {
        setError(t("identity.backDocumentInvalid"));
        setIdentityBusy(false);
        await supabase.storage.from("identity-documents").remove([path]);
        return;
      }
      const backExtension = identityBackFile.name.split(".").pop()?.toLowerCase() || "pdf";
      backPath = `${userId}/${identityType}-back-${Date.now()}.${backExtension}`;
      const { error: backUploadError } = await supabase.storage
        .from("identity-documents")
        .upload(backPath, identityBackFile, {
          upsert: false,
          contentType: identityBackFile.type,
        });
      if (backUploadError) {
        setError(backUploadError.message);
        setIdentityBusy(false);
        await supabase.storage.from("identity-documents").remove([path]);
        return;
      }
    }

    const { data, error: verificationError } = await supabase.rpc(
      "submit_identity_verification",
      {
        p_document_type: identityType,
        p_document_path: path,
        p_document_back_path: backPath,
        p_original_filename: identityFile.name,
      }
    );

    setIdentityBusy(false);
    if (verificationError) {
      setError(verificationError.message);
      return;
    }
    setIdentityVerification(data);
    setIdentityFile(null);
    setIdentityBackFile(null);
    setToast(t("identity.submitted"));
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
        <button data-icon="◆" disabled={busy} className="button-sunrise min-h-12 px-6 font-bold disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? t("profile.saving") : t("profile.save")}
        </button>
      </form>
      <section className="mt-6 rounded-[24px] border border-[#E8DED5] bg-white p-5 shadow-[0_14px_36px_rgba(72,58,45,.07)] md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#DC143C]">{t("identity.eyebrow")}</p>
            <h2 className="mt-1 text-xl font-bold text-[#003893]">{t("identity.title")}</h2>
          </div>
          {identityVerification && (
            <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
              identityVerification.status === "verified"
                ? "bg-[#E8F6ED] text-[#287A43]"
                : identityVerification.status === "rejected"
                  ? "bg-[#FDE8EC] text-[#A81832]"
                  : "bg-[#FFF3D8] text-[#8A6508]"
            }`}>
              {identityVerification.status === "verified"
                ? t("identity.verified")
                : identityVerification.status === "rejected"
                  ? t("identity.rejected")
                  : t("identity.pending")}
            </span>
          )}
        </div>
        <p className="mt-3 text-sm leading-6 text-[#68737F]">{t("identity.description")}</p>

        {identityVerification?.status === "rejected" && identityVerification.rejection_reason && (
          <div className="mt-4 rounded-xl border border-[#F1C4CE] bg-[#FFF5F7] p-3 text-sm text-[#A81832]">
            <b>{t("identity.rejectionReason")}:</b> {identityVerification.rejection_reason}
          </div>
        )}

        {identityVerification?.status !== "verified" && (
          <form onSubmit={submitIdentityVerification} className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-bold">
              {t("identity.documentType")}
              <select
                value={identityType}
                onChange={(event)=>setIdentityType(event.target.value)}
                disabled={identityBusy || identityVerification?.status === "pending"}
                className="min-h-12 rounded-xl border border-[#DDD3C8] bg-white px-4 font-normal"
              >
                <option value="birth_certificate">{t("identity.birthCertificate")}</option>
                <option value="citizenship">{t("identity.citizenship")}</option>
                <option value="license">{t("identity.license")}</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold">
              {["citizenship", "license"].includes(identityType)
                ? t("identity.documentFront")
                : t("identity.document")}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(event)=>setIdentityFile(event.target.files?.[0] || null)}
                disabled={identityBusy || identityVerification?.status === "pending"}
                className="min-h-12 rounded-xl border border-[#DDD3C8] px-3 py-2 text-sm font-normal"
              />
            </label>
            {["citizenship", "license"].includes(identityType) && (
              <label className="grid gap-2 text-sm font-bold">
                {t("identity.documentBack")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(event)=>setIdentityBackFile(event.target.files?.[0] || null)}
                  disabled={identityBusy || identityVerification?.status === "pending"}
                  className="min-h-12 rounded-xl border border-[#DDD3C8] px-3 py-2 text-sm font-normal"
                />
              </label>
            )}
            <button
              data-icon="◆"
              disabled={identityBusy || identityVerification?.status === "pending"}
              className="button-ocean min-h-12 px-5 font-bold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {identityBusy ? t("identity.submitting") : identityVerification?.status === "pending" ? t("identity.pending") : t("identity.submit")}
            </button>
          </form>
        )}
      </section>
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
