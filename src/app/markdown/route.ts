import { plainPage } from "@/lib/plain";

export function GET() {
  return new Response(plainPage(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
