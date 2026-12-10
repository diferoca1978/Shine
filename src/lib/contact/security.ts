/**
 * Contact-form security helpers (Shine harness template).
 *
 * Source of truth: harness-tools `skills/nuevo-cliente/templates/contact/contact-security.ts`.
 * Copy it byte for byte to `src/lib/contact/security.ts`. Never edit the copy:
 * change the template and re-copy. `portfolio-audit.sh` (column CLIB) flags drift.
 * Rules: AGENTS.md § Contact forms. Spec: harness-tools `specs/01-secure-contact-forms.md`.
 *
 * Repo-independent on purpose: imports only `astro:*` and `astro/zod`, never the
 * site's company config. The action passes the business name in.
 *
 * Requires in astro.config.mjs → env.schema (context "server", access "secret",
 * optional true): RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL.
 */
import { ActionError } from "astro:actions";
import { z } from "astro/zod";
import {
  RESEND_API_KEY,
  CONTACT_TO_EMAIL,
  CONTACT_FROM_EMAIL,
} from "astro:env/server";

/** What the visitor gets when sending fails. Never the provider's error text. */
export const GENERIC_SEND_ERROR =
  "No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde.";

/** Escape visitor input before it goes into the email HTML (rule 5). */
export function escapeHtml(value: string | null | undefined): string {
  if (value == null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Honeypot field name; the form renders a hidden input with this name. */
export const HONEYPOT_FIELD_NAME = "website";

/** Spread into the action's input schema: `z.object({ ...fields, ...honeypotField })`. */
export const honeypotField = {
  website: z.string().optional(),
};

/** True when a bot filled the honeypot: return `{ ok: true }` and send nothing (rule 3). */
export function isHoneypotFilled(website: string | null | undefined): boolean {
  return typeof website === "string" && website.trim().length > 0;
}

/** Phone validation, length and format (rule 4). */
export const phoneSchema = z
  .string()
  .min(10, "El teléfono debe tener al menos 10 caracteres")
  .max(20, "El teléfono debe tener como máximo 20 caracteres")
  .regex(
    /^[\+]?[0-9\s]+$/,
    "El teléfono solo puede contener números, espacios y el símbolo +",
  );

export interface MailConfig {
  apiKey: string;
  to: string;
  from: string;
}

/**
 * Recipient and sender only from env vars, no defaults (rule 1).
 * `senderName` is the site's business name; `from` becomes `Name <address>`.
 * Throws the generic error when any variable is missing; logs the names only.
 */
export function getMailConfig(senderName: string): MailConfig {
  const missing = [
    ["RESEND_API_KEY", RESEND_API_KEY],
    ["CONTACT_TO_EMAIL", CONTACT_TO_EMAIL],
    ["CONTACT_FROM_EMAIL", CONTACT_FROM_EMAIL],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error(`Contact form: missing env vars: ${missing.join(", ")}`);
    throw new ActionError({
      code: "INTERNAL_SERVER_ERROR",
      message: GENERIC_SEND_ERROR,
    });
  }

  const name = senderName.replace(/[<>"]/g, "").trim();
  return {
    apiKey: RESEND_API_KEY as string,
    to: CONTACT_TO_EMAIL as string,
    from: name ? `${name} <${CONTACT_FROM_EMAIL}>` : (CONTACT_FROM_EMAIL as string),
  };
}

/**
 * Log the real error server-side and throw the generic one (rule 7).
 * Safe to call from both the `if (error)` branch and the `catch`: the generic
 * error thrown by the first call is rethrown as-is, so it is logged only once.
 */
export function sendFailure(err: unknown): never {
  if (err instanceof ActionError && err.message === GENERIC_SEND_ERROR) throw err;
  console.error("Contact form: send failed:", err);
  throw new ActionError({
    code: "INTERNAL_SERVER_ERROR",
    message: GENERIC_SEND_ERROR,
  });
}
