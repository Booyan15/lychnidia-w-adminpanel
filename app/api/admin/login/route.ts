import { NextResponse } from "next/server";
import { getAdminSetupError, setAdminSession, verifyAdminPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password || "";

  const setupError = getAdminSetupError();
  if (setupError) {
    return NextResponse.json({ message: setupError }, { status: 500 });
  }

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ message: "Wrong password." }, { status: 401 });
  }

  const set = await setAdminSession();
  if (!set) {
    return NextResponse.json({ message: "Admin session could not be created." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
