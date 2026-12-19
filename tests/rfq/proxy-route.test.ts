import { afterEach, describe, expect, vi } from "vitest";
import { POST } from "@/app/api/rfq/route";
import { fnTest } from "../fn";

const BODY = {
  requestId: "req-12345678",
  config: { frame: "xd04-3-2t" },
  buyer: { email: "buyer@example.com", country: "DE", quantity: 20, plugStandard: "EU" },
};

function jsonRequest(body: string): Request {
  return new Request("http://localhost/api/rfq", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("M04.F01 RFQ 代理 route handler", () => {
  fnTest(
    ["M04.F01"],
    "缺 DESK_API_BASE_URL 时 500 server_misconfigured 且不出站",
    async () => {
      const calls: string[] = [];
      vi.stubEnv("DESK_API_BASE_URL", "");
      vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string) => {
          calls.push(url);
          return new Response("{}", { status: 201 });
        }),
      );
      const res = await POST(jsonRequest(JSON.stringify(BODY)));
      expect(res.status).toBe(500);
      const json = (await res.json()) as { error: string; message: string };
      expect(json.error).toBe("server_misconfigured");
      expect(json.message).toContain("DESK_API_BASE_URL");
      expect(calls).toEqual([]);
    },
  );

  fnTest(["M04.F01"], "转发 JSON 到 api 并原样回传 201 响应", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubEnv("DESK_API_BASE_URL", "https://api.example.com/");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push({ url, init });
        return new Response(JSON.stringify({ rfqId: "rfq-1", duplicate: false }), {
          status: 201,
          headers: { "content-type": "application/json" },
        });
      }),
    );
    const res = await POST(jsonRequest(JSON.stringify(BODY)));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ rfqId: "rfq-1", duplicate: false });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://api.example.com/api/rfq");
    expect(calls[0]?.init.method).toBe("POST");
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual(BODY);
  });

  fnTest(
    ["M04.F01"],
    "边界：非法 JSON 400 / 上游不可达 502 / 上游 400 透传",
    async () => {
      vi.stubEnv("DESK_API_BASE_URL", "https://api.example.com");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response("{}", { status: 201 })),
      );
      const bad = await POST(jsonRequest("not-json"));
      expect(bad.status).toBe(400);
      expect(((await bad.json()) as { error: string }).error).toBe("invalid_json");

      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          throw new Error("network down");
        }),
      );
      const down = await POST(jsonRequest(JSON.stringify(BODY)));
      expect(down.status).toBe(502);
      expect(((await down.json()) as { error: string }).error).toBe(
        "upstream_unreachable",
      );

      vi.stubGlobal(
        "fetch",
        vi.fn(
          async () =>
            new Response(JSON.stringify({ error: "validation_error", issues: [] }), {
              status: 400,
              headers: { "content-type": "application/json" },
            }),
        ),
      );
      const relay = await POST(jsonRequest(JSON.stringify(BODY)));
      expect(relay.status).toBe(400);
      expect(((await relay.json()) as { error: string }).error).toBe("validation_error");
    },
  );
});
