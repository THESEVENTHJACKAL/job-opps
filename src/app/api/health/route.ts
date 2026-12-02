import { config } from "@/lib/config";

export function GET() {
  return Response.json({ status: "ok", version: config.version });
}
