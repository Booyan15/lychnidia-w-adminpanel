import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteProduct, menuErrorResponse, updateProduct } from "@/lib/menu-service";
import type { ProductInput } from "@/lib/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<ProductInput>;
    return NextResponse.json({ menu: await updateProduct(id, body), message: "Product saved." });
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
    return NextResponse.json({ menu: await deleteProduct(id), message: "Product deleted." });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
