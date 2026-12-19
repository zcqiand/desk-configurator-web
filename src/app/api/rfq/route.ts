import { NextResponse } from "next/server";
import { ConfigError, requireEnv } from "@/config/env";

const RFQ_PATH = "/api/rfq";

function errorResponse(status: number, error: string, message?: string): NextResponse {
  const body: { error: string; message?: string } = { error };
  if (message) body.message = message;
  return NextResponse.json(body, { status });
}

/**
 * D3=A：前端经 Next route handler 代理 api，隐藏 api 地址并留限流位。
 * 环境变量缺失即 500 server_misconfigured（不出站）；上游异常 502；其余状态码原样透传。
 */
export async function POST(request: Request): Promise<NextResponse> {
  let baseUrl: string;
  try {
    baseUrl = requireEnv("DESK_API_BASE_URL");
  } catch (error) {
    const message = error instanceof ConfigError ? error.message : "环境变量配置缺失";
    return errorResponse(500, "server_misconfigured", message);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse(400, "invalid_json");
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${baseUrl.replace(/\/+$/, "")}${RFQ_PATH}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return errorResponse(502, "upstream_unreachable");
  }

  let data: unknown;
  try {
    data = await upstream.json();
  } catch {
    data = { error: "upstream_invalid_response" };
  }
  return NextResponse.json(data, { status: upstream.status });
}
