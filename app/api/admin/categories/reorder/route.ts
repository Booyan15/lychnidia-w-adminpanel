import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { menuErrorResponse, reorderCategories } from "@/lib/menu-service";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { orderedIds?: string[] };
    return NextResponse.json({
      menu: await reorderCategories(body.orderedIds || []),
      message: "Category order saved.",
    });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
