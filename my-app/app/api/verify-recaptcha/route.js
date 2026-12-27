export async function POST(request) {
    let body;

    try {
        body = await request.json();
    } catch {
        return Response.json(
            { success: false, error: "Invalid verification request." },
            { status: 400 }
        );
    }

    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const secret = process.env.RECAPTCHA_SECRET_KEY;

    if (!secret) {
        return Response.json(
            { success: false, error: "reCAPTCHA is not configured on the server." },
            { status: 503 }
        );
    }
    if (!token) {
        return Response.json(
            { success: false, error: "Complete the reCAPTCHA verification." },
            { status: 400 }
        );
    }

    try {
        const verification = await fetch(
            "https://www.google.com/recaptcha/api/siteverify",
            {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    secret,
                    response: token,
                    remoteip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "",
                }).toString(),
                cache: "no-store",
            }
        );

        if (!verification.ok) {
            throw new Error("Verification service unavailable");
        }

        const data = await verification.json();
        if (!data.success) {
            return Response.json(
                { success: false, error: "reCAPTCHA verification failed. Please try again." },
                { status: 400 }
            );
        }

        return Response.json({ success: true });
    } catch {
        return Response.json(
            { success: false, error: "reCAPTCHA verification is temporarily unavailable." },
            { status: 502 }
        );
    }
}
