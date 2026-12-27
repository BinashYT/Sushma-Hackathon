export async function generateMetadata({ params }) {
  const { username } = await params;
  let profile = null;

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (supabaseUrl && supabaseKey) {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/profiles?select=display_name,username,bio,avatar_url&username=ilike.${encodeURIComponent(username)}&limit=1`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          cache: "force-cache",
        }
      );
      if (response.ok) {
        const rows = await response.json();
        profile = Array.isArray(rows) ? rows[0] || null : null;
      }
    }
  } catch {
    profile = null;
  }

  if (!profile) return { title: "Profile not found" };

  const title = `${profile.display_name} (@${profile.username}) | Cyber Chautari`;
  const description = profile.bio?.slice(0, 160) || "Community member on Cyber Chautari";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: profile.avatar_url ? [{ url: profile.avatar_url }] : undefined,
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: profile.avatar_url ? [profile.avatar_url] : undefined,
    },
  };
}

export default function ProfileLayout({ children }) {
  return children;
}
