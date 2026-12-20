import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext Cloudflare 适配器配置。
 * 站点页面为纯 SSG（/[locale] 与 /[locale]/configure 共 4 页）+ 动态 route handler
 * （/api/health、/api/rfq），没有 ISR / revalidate，使用默认增量缓存即可。
 */
export default defineCloudflareConfig({});
