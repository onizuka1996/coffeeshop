import { NextResponse } from "next/server";
import { logout } from "@/lib/auth";

export async function POST(req: Request) {
  await logout();
  const url = new URL(req.url);
  url.pathname = "/admin";
  url.search = "";
  url.hash = "";
  return NextResponse.redirect(url, { status: 303 });
}

