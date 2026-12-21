import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  const providedSecret = req.headers.get("x-hefly-revalidate-secret")?.trim();

  if (!configuredSecret || !providedSecret || providedSecret !== configuredSecret) {
    return NextResponse.json(
      { statusCode: 401, message: "Unauthorized revalidation request" },
      { status: 401 },
    );
  }

  let paths: string[] = ["/", "/shop"];
  try {
    const body = (await req.json()) as { paths?: unknown };
    if (Array.isArray(body.paths)) {
      const cleaned = body.paths
        .filter((p): p is string => typeof p === "string" && p.startsWith("/"))
        .slice(0, 10);
      if (cleaned.length > 0) {
        paths = cleaned;
      }
    }
  } catch {
    // Use default paths
  }

  for (const path of paths) {
    revalidatePath(path, "page");
  }
  revalidatePath("/", "layout");
  revalidatePath("/product/[slug]", "page");

  return NextResponse.json({ revalidated: true, paths });
}
