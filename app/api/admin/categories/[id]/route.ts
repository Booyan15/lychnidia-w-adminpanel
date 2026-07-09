import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteCategory, menuErrorResponse, updateCategory } from "@/lib/menu-service";
import type { CategoryInput } from "@/lib/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<CategoryInput>;
    return NextResponse.json({ menu: await updateCategory(id, body), message: "Category saved." });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    return NextResponse.json({ menu: await deleteCategory(id), message: "Category deleted." });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
