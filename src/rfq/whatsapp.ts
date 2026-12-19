import { serializeSelection } from "@/config/url";
import type { Selection } from "@/config/types";
import { activeElectronics } from "@/config/rules";
import { getTranslator } from "@/i18n/translator";
import { localePath, type Locale } from "@/i18n/locales";
import { optionLabel } from "@/pdf/labels";

/** 手机号只留数字（wa.me 要求）；不足 8 位视为无效。 */
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) throw new Error(`手机号格式无效：${phone}`);
  return digits;
}

export type WhatsAppMessageInput = {
  locale: Locale;
  selection: Selection;
  origin: string;
};

/** 预填消息：本地化问候 + 当前配置摘要 + 配置短链（手摇桌架省略电子件）。 */
export function buildWhatsAppMessage(input: WhatsAppMessageInput): string {
  const { locale, selection, origin } = input;
  const t = getTranslator(locale);
  const base = origin.replace(/\/+$/, "");
  const link = `${base}${localePath(locale, "/configure")}?${serializeSelection(selection)}`;
  const electronics = activeElectronics(selection);
  const lines: string[] = [t("whatsapp.greeting")];
  lines.push(
    `- ${t("category.frame")}: ${optionLabel("frame", selection.frame)[locale]}`,
  );
  lines.push(
    `- ${t("category.topShape")}: ${optionLabel("topShape", selection.topShape)[locale]}`,
  );
  lines.push(
    `- ${t("category.topSize")}: ${optionLabel("topSize", selection.topSize)[locale]}`,
  );
  lines.push(
    `- ${t("category.topFinish")}: ${optionLabel("topFinish", selection.topFinish)[locale]}`,
  );
  lines.push(
    `- ${t("category.color")}: ${optionLabel("color", selection.color)[locale]}`,
  );
  if (electronics.controller !== null) {
    lines.push(
      `- ${t("category.controller")}: ${optionLabel("controller", electronics.controller)[locale]}`,
    );
  }
  if (electronics.handset !== null) {
    lines.push(
      `- ${t("category.handset")}: ${optionLabel("handset", electronics.handset)[locale]}`,
    );
  }
  if (selection.accessories.length > 0) {
    const names = selection.accessories
      .map((id) => optionLabel("accessories", id)[locale])
      .join(", ");
    lines.push(`- ${t("config.accessories")}: ${names}`);
  }
  lines.push(`${t("whatsapp.configLink")}: ${link}`);
  return lines.join("\n");
}

export type WhatsAppUrlInput = WhatsAppMessageInput & { phone: string };

export function buildWhatsAppUrl(input: WhatsAppUrlInput): string {
  const digits = normalizePhone(input.phone);
  const text = buildWhatsAppMessage(input);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
