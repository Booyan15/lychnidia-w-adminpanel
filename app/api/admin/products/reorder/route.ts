import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { menuErrorResponse, reorderProducts } from "@/lib/menu-service";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { categoryId?: string; orderedIds?: string[] };
    return NextResponse.json({
      menu: await reorderProducts(body.categoryId || "", body.orderedIds || []),
      message: "Product order saved.",
    });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
