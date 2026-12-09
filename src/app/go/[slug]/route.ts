import { NextResponse } from "next/server";
import { recordSponsorClickBySlug } from "@/lib/analytics";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const targetUrl = recordSponsorClickBySlug(slug);
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return NextResponse.redirect(new URL("/sponsors", "https://pnwsoccer.ai"), 302);
  }

  return NextResponse.redirect(targetUrl, 302);
}
