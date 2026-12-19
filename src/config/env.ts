import "server-only";

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/**
 * fail-fast 读取服务端环境变量：缺失或空串直接抛错并指名键，
 * 绝不提供默认值兜底（suite-hard-rules §1）。
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ConfigError(`缺少环境变量：${name}`);
  }
  return value.trim();
}
