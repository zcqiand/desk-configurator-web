"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Selection } from "@/config/types";
import { getTranslator } from "@/i18n/translator";
import type { Locale } from "@/i18n/locales";
import {
  PLUG_STANDARDS,
  buildRfqRequest,
  createRequestId,
  validateRfqForm,
  type RfqFieldName,
} from "@/rfq/form-schema";

type RfqFormProps = {
  locale: Locale;
  selection: Selection;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  getSnapshot: () => string | null;
  onSubmitted: (rfqId: string) => void;
};

type RfqResponse = { rfqId?: string; error?: string; message?: string };

export function RfqForm({
  locale,
  selection,
  quantity,
  onQuantityChange,
  getSnapshot,
  onSubmitted,
}: RfqFormProps) {
  const t = getTranslator(locale);
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [plugStandard, setPlugStandard] = useState("");
  const [oemBranding, setOemBranding] = useState("");
  const [errors, setErrors] = useState<Partial<Record<RfqFieldName, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateRfqForm({
      email,
      country,
      quantity,
      plugStandard: plugStandard === "" ? undefined : plugStandard,
      oemBranding,
    });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const snapshot = getSnapshot();
      const body = buildRfqRequest({
        requestId: createRequestId(),
        selection,
        buyer: validation.values,
        snapshotDataUrl: snapshot ?? undefined,
      });
      const response = await fetch("/api/rfq", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as RfqResponse;
      if (!response.ok || !payload.rfqId) {
        throw new Error(payload.message ?? payload.error ?? `HTTP ${response.status}`);
      }
      setSubmittedId(payload.rfqId);
      onSubmitted(payload.rfqId);
      toast.success(t("rfq.success", { rfqId: payload.rfqId }));
    } catch (error) {
      toast.error(
        t("rfq.error", {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderError = (name: RfqFieldName) => {
    const key = errors[name];
    if (!key) return null;
    return <p className="text-destructive text-xs">{t(key)}</p>;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div className="space-y-1">
        <Label htmlFor="rfq-email">{t("rfq.email")}</Label>
        <Input
          id="rfq-email"
          type="email"
          value={email}
          aria-invalid={Boolean(errors.email)}
          onChange={(event) => setEmail(event.target.value)}
        />
        {renderError("email")}
      </div>
      <div className="space-y-1">
        <Label htmlFor="rfq-country">{t("rfq.country")}</Label>
        <Input
          id="rfq-country"
          value={country}
          aria-invalid={Boolean(errors.country)}
          onChange={(event) => setCountry(event.target.value)}
        />
        {renderError("country")}
      </div>
      <div className="space-y-1">
        <Label htmlFor="rfq-quantity">{t("rfq.quantity")}</Label>
        <Input
          id="rfq-quantity"
          type="number"
          min={1}
          step={1}
          value={quantity}
          aria-invalid={Boolean(errors.quantity)}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (Number.isInteger(next) && next >= 1) onQuantityChange(next);
          }}
        />
        {renderError("quantity")}
      </div>
      <div className="space-y-1">
        <Label htmlFor="rfq-plug">{t("rfq.plugStandard")}</Label>
        <Select value={plugStandard} onValueChange={setPlugStandard}>
          <SelectTrigger id="rfq-plug" aria-invalid={Boolean(errors.plugStandard)}>
            <SelectValue placeholder={t("rfq.plugPlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {PLUG_STANDARDS.map((code) => (
              <SelectItem key={code} value={code}>
                {t(`rfq.plug.${code.toLowerCase()}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {renderError("plugStandard")}
      </div>
      <div className="space-y-1">
        <Label htmlFor="rfq-oem">{t("rfq.oemBranding")}</Label>
        <Textarea
          id="rfq-oem"
          value={oemBranding}
          placeholder={t("rfq.oemPlaceholder")}
          onChange={(event) => setOemBranding(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? t("rfq.submitting") : t("rfq.submit")}
        </Button>
        {submittedId && (
          <p className="text-muted-foreground text-xs">
            {t("rfq.success", { rfqId: submittedId })}
          </p>
        )}
      </div>
    </form>
  );
}
