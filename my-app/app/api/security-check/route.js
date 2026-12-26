import crypto from "node:crypto";

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const type = body?.type;

  if (type === "password") {
    const password = typeof body.password === "string" ? body.password : "";
    if (!password) {
      return Response.json({ error: "Enter a password." }, { status: 400 });
    }

    const sha1 = crypto.createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    try {
      const response = await fetchWithTimeout(
        `https://api.pwnedpasswords.com/range/${prefix}`,
        {
          headers: {
            "Add-Padding": "true",
            "User-Agent": "Cyber-Chautari-security-check",
          },
          cache: "no-store",
        }
      );

      if (!response.ok) {
        return Response.json({ error: "The password service is temporarily unavailable." }, { status: 502 });
      }

      const text = await response.text();
      const match = text
        .split(/\r?\n/)
        .map((line) => line.trim().split(":"))
        .find(([hashSuffix]) => hashSuffix === suffix);
      const count = match ? Number.parseInt(match[1], 10) : 0;

      return Response.json({
        type: "password",
        pwned: count > 0,
        count: Number.isFinite(count) ? count : 0,
        source: "Have I Been Pwned",
      });
    } catch {
      return Response.json({ error: "The password service is temporarily unavailable." }, { status: 502 });
    }
  }

  if (type === "email") {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    try {
      const response = await fetchWithTimeout(
        `https://api.xposedornot.com/v1/check-email/${encodeURIComponent(email)}`,
        { headers: { Accept: "application/json" }, cache: "no-store" }
      );

      if (response.status === 404) {
        return Response.json({
          type: "email",
          pwned: false,
          breaches: [],
          source: "XposedOrNot",
        });
      }

      if (!response.ok) {
        return Response.json({ error: "The email service is temporarily unavailable." }, { status: 502 });
      }

      const data = await response.json();
      const rawBreaches = Array.isArray(data?.Breaches)
        ? data.Breaches
        : Array.isArray(data?.breaches)
          ? data.breaches
          : [];
      const breaches = rawBreaches
        .flatMap((breach) => (Array.isArray(breach) ? breach : [breach]))
        .map((breach) => String(breach))
        .filter((breach, index, all) => breach && all.indexOf(breach) === index);

      return Response.json({
        type: "email",
        pwned: breaches.length > 0,
        breaches,
        source: "XposedOrNot",
      });
    } catch {
      return Response.json({ error: "The email service is temporarily unavailable." }, { status: 502 });
    }
  }

  return Response.json({ error: "Unsupported check type." }, { status: 400 });
}
