import { NextResponse } from "next/server";
import {
  createPkcePair,
  generateState,
  getProviderConfig,
  getPublicOrigin,
  OAUTH_TX_COOKIE,
  type OAuthProvider,
} from "@/lib/auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  if (provider !== "google" && provider !== "microsoft") {
    return NextResponse.json({ error: "Unsupported auth provider" }, { status: 400 });
  }

  const origin = getPublicOrigin(req);
  const cfg = getProviderConfig(provider as OAuthProvider, origin);
  if (!cfg.clientId || !cfg.clientSecret) {
    return NextResponse.redirect(`${origin}/my-teams?auth_error=provider_not_configured`);
  }

  const state = generateState();
  const { verifier, challenge } = createPkcePair();

  const reqUrl = new URL(req.url);
  const rawNext = reqUrl.searchParams.get("next") || "/my-teams";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/my-teams";

  const authParams = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: cfg.scope,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  if (provider === "google") {
    authParams.set("prompt", "select_account");
  } else {
    authParams.set("response_mode", "query");
    authParams.set("prompt", "select_account");
  }

  const redirectTarget = `${cfg.authUrl}?${authParams.toString()}`;
  const res = NextResponse.redirect(redirectTarget);
  res.cookies.set(
    OAUTH_TX_COOKIE,
    JSON.stringify({ provider, state, verifier, next: safeNext }),
    {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/api/auth",
      maxAge: 600,
    }
  );
  return res;
}
