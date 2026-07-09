import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMenuData, menuErrorResponse } from "@/lib/menu-service";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    return NextResponse.json({ menu: await getMenuData() });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
