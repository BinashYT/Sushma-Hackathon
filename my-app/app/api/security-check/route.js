import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isPrivateAddress(address) {
    if (net.isIPv4(address)) {
      const [a, b] = address.split(".").map(Number);
      return (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 100 && b >= 64 && b <= 127) ||
        a >= 224
      );
    }

    if (net.isIPv6(address)) {
      const normalized = address.toLowerCase();
      return (
        normalized === "::1" ||
        normalized === "::" ||
        normalized.startsWith("fc") ||
        normalized.startsWith("fd") ||
        normalized.startsWith("fe8") ||
        normalized.startsWith("fe9") ||
        normalized.startsWith("fea") ||
        normalized.startsWith("feb")
      );
    }

    return false;
}

async function validatePublicUrl(rawUrl) {
    let url;
    try {
      url = new URL(rawUrl);
    } catch {
      throw new Error("Enter a valid http:// or https:// link.");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Only http:// and https:// links can be checked.");
    }

    const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    if (
      !hostname ||
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal")
    ) {
      throw new Error("Private and local links cannot be checked.");
    }

    if (net.isIP(hostname)) {
      if (isPrivateAddress(hostname)) throw new Error("Private and local links cannot be checked.");
    } else {
      let addresses;
      try {
        addresses = await dns.lookup(hostname, { all: true });
      } catch {
        throw new Error("This domain could not be resolved.");
      }
      if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) {
        throw new Error("Private or invalid domains cannot be checked.");
      }
    }

    return { url, hostname };
}

function getRdapValue(rdap, key) {
    const event = Array.isArray(rdap?.events)
      ? rdap.events.find((item) => item.eventAction === key)
      : null;
    return event?.eventDate || null;
}

function getRdapRegistrar(rdap) {
    const entities = Array.isArray(rdap?.entities) ? rdap.entities : [];
    for (const entity of entities) {
      if (Array.isArray(entity.roles) && entity.roles.includes("registrar")) {
        if (typeof entity.handle === "string") return entity.handle;
        const vcard = entity.vcardArray?.[1];
        const fn = vcard?.find((item) => item[0] === "fn");
        if (fn?.[3]) return String(fn[3]);
      }
    }
    return rdap?.registrarName || null;
}

function extractHtmlDetails(html) {
    if (!html) return {};
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descriptionMatch = html.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:description|og:description)["']/i);

    const clean = (value) => value
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ")
      .replace(/&#8211;|&ndash;/g, "-")
      .replace(/&#8212;|&mdash;/g, "-")
      .replace(/&quot;/g, '"')
      .replace(/&#0*39;|&apos;/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    return {
      title: titleMatch ? clean(titleMatch[1]).slice(0, 160) : null,
      description: descriptionMatch ? clean(descriptionMatch[1]).slice(0, 280) : null,
    };
}

async function checkGoogleSafeBrowsing(url) {
    const key = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
    if (!key) return null;

    const response = await fetchWithTimeout(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "cyber-chautari", clientVersion: "1.0" },
          threatInfo: {
            threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) throw new Error("Google Safe Browsing is temporarily unavailable.");
    const data = await response.json();
    return (data?.matches || []).map((match) => match.threatType).filter(Boolean);
}

async function checkVirusTotal(domain) {
    const key = process.env.VIRUSTOTAL_API_KEY;
    if (!key) return null;

    const response = await fetchWithTimeout(
      `https://www.virustotal.com/api/v3/domains/${encodeURIComponent(domain)}`,
      { headers: { "x-apikey": key }, cache: "no-store" },
      10000
    );

    if (response.status === 404) return { malicious: 0, suspicious: 0, undetected: 0, harmless: 0 };
    if (!response.ok) throw new Error("VirusTotal is temporarily unavailable.");
    const data = await response.json();
    const stats = data?.data?.attributes?.last_analysis_stats || {};
    return {
      malicious: Number(stats.malicious || 0),
      suspicious: Number(stats.suspicious || 0),
      undetected: Number(stats.undetected || 0),
      harmless: Number(stats.harmless || 0),
    };
}

async function checkUrlHaus(hostname) {
  const response = await fetchWithTimeout(
    "https://urlhaus-api.abuse.ch/v1/host/",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ host: hostname }),
      cache: "no-store",
    },
    10000
  );

  if (!response.ok) throw new Error("URLhaus is temporarily unavailable.");
  const data = await response.json();
  if (data?.query_status !== "ok") return { listed: false, urlCount: 0, threat: null };

  const urls = Array.isArray(data.urls) ? data.urls : [];
  return {
    listed: urls.length > 0,
    urlCount: urls.length,
    threat: urls[0]?.threat || null,
  };
}

function extractRegistrableDomain(hostname) {
  const hostnameLabels = hostname.replace(/\.$/, "").split(".");
  if (hostnameLabels.length <= 2) return hostnameLabels.join(".");

  const multiPartSuffixes = [
    "co.uk", "org.uk", "me.uk", "ac.uk",
    "com.au", "net.au", "org.au",
    "co.in", "net.in", "org.in",
    "co.jp", "ne.jp", "or.jp",
    "com.br", "com.cn", "com.mx", "com.sg",
  ];
  const lastTwo = hostnameLabels.slice(-2).join(".");
  const lastThree = hostnameLabels.slice(-3).join(".");

  if (multiPartSuffixes.includes(lastTwo) || multiPartSuffixes.includes(lastThree)) {
    return lastThree;
  }
  return lastTwo;
}

function getContentWarnings(url, title, description) {
  const text = [url.toString(), title, description].filter(Boolean).join(" ").toLowerCase();
  const patterns = [
    ["free download", "Free-download or unauthorized distribution language"],
    ["free movies", "Free-movie or unauthorized movie distribution language"],
    ["free movie", "Free-movie or unauthorized movie distribution language"],
    ["watch free movies", "Unauthorized free-movie streaming language"],
    ["watch movies free", "Unauthorized free-movie streaming language"],
    ["download free movies", "Free-movie download or piracy language"],
    ["download free movie", "Free-movie download or piracy language"],
    ["full movies online", "Potential unauthorized full-movie streaming language"],
    ["full movie", "Potential unauthorized full-movie download or streaming language"],
    ["hd movies", "Movie-download or piracy language"],
    ["download movies", "Movie-download or piracy language"],
    ["watch movies", "Unauthorized streaming language"],
    ["free anime", "Free-anime or unauthorized anime distribution language"],
    ["anime download", "Anime-download or piracy language"],
    ["download anime", "Anime-download or piracy language"],
    ["watch anime", "Unauthorized anime streaming language"],
    ["anime series", "Potential unauthorized anime catalog"],
    ["free software", "Free-software or unauthorized software distribution language"],
    ["crack", "Cracked software or activation bypass language"],
    ["cracked", "Cracked software or activation bypass language"],
    ["keygen", "Software key generator or activation bypass language"],
    ["product key", "Unofficial software activation or key language"],
    ["preactivated", "Pre-activated software language"],
    ["full version", "Unofficial full-version software language"],
    ["portable", "Unofficial portable software language"],
    ["free games", "Free-games or unauthorized game distribution language"],
    ["free pc games", "Free-PC-game or piracy language"],
    ["download games", "Game-download or piracy language"],
    ["pc game", "Potential unauthorized PC game distribution"],
    ["game repack", "Repacked game or unofficial game distribution language"],
    ["repack", "Repacked software or game distribution language"],
    ["torrent", "Torrent activity language"],
    ["pirated", "Pirated-content language"],
    ["otp", "OTP or credential request language"],
  ];
  return [...new Set(patterns
    .filter(([keyword]) => text.includes(keyword))
    .map(([, label]) => label))];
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

  if (type === "link") {
      const input = typeof body.url === "string" ? body.url.trim() : "";
      if (!input) return Response.json({ error: "Enter a website link." }, { status: 400 });

      try {
        const { url, hostname } = await validatePublicUrl(input);
        const domain = extractRegistrableDomain(hostname);

        const redirects = [];
        let visitUrl = url;
        let visitResponse = null;

        for (let index = 0; index < 5; index += 1) {
          await validatePublicUrl(visitUrl.toString());
          visitResponse = await fetchWithTimeout(
            visitUrl.toString(),
            { method: "GET", redirect: "manual", headers: { "User-Agent": "Cyber-Chautari-link-check/1.0" }, cache: "no-store" },
            10000
          );

          if ([301, 302, 303, 307, 308].includes(visitResponse.status)) {
            const location = visitResponse.headers.get("location");
            if (!location) break;
            const nextUrl = new URL(location, visitUrl);
            redirects.push(nextUrl.toString());
            visitUrl = nextUrl;
            continue;
          }
          break;
        }

        let html = "";
        if (visitResponse?.ok && (visitResponse.headers.get("content-type") || "").includes("text/html")) {
          html = (await visitResponse.text()).slice(0, 500000);
        }
        const details = extractHtmlDetails(html);

        const rdapPromise = fetchWithTimeout(
          `https://rdap.org/domain/${encodeURIComponent(domain)}`,
          { headers: { Accept: "application/json" }, cache: "no-store" },
          10000
        ).then(async (response) => (response.ok ? response.json() : null)).catch(() => null);

        const [rdap, googleThreatTypes, virusTotal, urlHaus] = await Promise.all([
          rdapPromise,
          checkGoogleSafeBrowsing(url.toString()).catch(() => null),
          checkVirusTotal(domain).catch(() => null),
          checkUrlHaus(hostname).catch(() => null),
        ]);

        const registeredAt = getRdapValue(rdap, "registration");
        const expiresAt = getRdapValue(rdap, "expiration");
        const updatedAt = getRdapValue(rdap, "last changed");
        const creationDate = registeredAt ? new Date(registeredAt) : null;
        const domainAgeDays = creationDate && !Number.isNaN(creationDate.valueOf())
          ? Math.max(0, Math.floor((Date.now() - creationDate.valueOf()) / 86400000))
          : null;
        const contentWarnings = getContentWarnings(url, details.title, details.description);

        const suspicious = [
          visitUrl.protocol !== "https:",
          domainAgeDays !== null && domainAgeDays < 30,
          (googleThreatTypes && googleThreatTypes.length > 0),
          (virusTotal?.malicious > 0 || virusTotal?.suspicious > 0),
          urlHaus?.listed === true,
          contentWarnings.length > 0,
          contentWarnings.length >= 2,
        ].filter(Boolean).length;

        const riskLevel = suspicious >= 2 || (googleThreatTypes?.length > 0) || (virusTotal?.malicious > 0) || urlHaus?.listed
          ? "high"
          : suspicious === 1
            ? "caution"
            : "low";

        const addresses = await dns.lookup(hostname, { all: true }).catch(() => []);

        return Response.json({
          type: "link",
          domain,
          hostname,
          finalUrl: visitUrl.toString(),
          httpStatus: visitResponse?.status || null,
          contentType: visitResponse?.headers.get("content-type") || null,
          ...details,
          https: visitUrl.protocol === "https:",
          redirects,
          riskLevel,
          contentWarnings,
          googleThreatTypes: googleThreatTypes || [],
          virusTotal,
          urlHaus,
          domainInfo: {
            registrar: getRdapRegistrar(rdap),
            registeredAt,
            expiresAt,
            updatedAt,
            domainAgeDays,
            status: Array.isArray(rdap?.status) ? rdap.status : [],
            nameservers: Array.isArray(rdap?.nameservers)
              ? rdap.nameservers.map((item) => item.ldhName).filter(Boolean)
              : [],
          },
          addresses: addresses.map(({ address }) => address),
          sources: {
            rdap: Boolean(rdap),
            googleSafeBrowsing: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY),
            virusTotal: Boolean(process.env.VIRUSTOTAL_API_KEY),
          },
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "The link could not be checked.";
        const isInputError = /Enter|Only|Private|local|resolved|invalid/i.test(message);
        return Response.json({ error: message }, { status: isInputError ? 400 : 502 });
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
