import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createProduct, menuErrorResponse } from "@/lib/menu-service";
import type { ProductInput } from "@/lib/types";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ProductInput>;
    return NextResponse.json({ menu: await createProduct(body), message: "Product created." });
  } catch (error) {
    const response = menuErrorResponse(error);
    return NextResponse.json({ message: response.message }, { status: response.status });
  }
}
