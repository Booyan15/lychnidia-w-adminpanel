import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createCategory, menuErrorResponse } from "@/lib/menu-service";
import type { CategoryInput } from "@/lib/types";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CategoryInput>;
    return NextResponse.json({ menu: await createCategory(body), message: "Category created." });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
