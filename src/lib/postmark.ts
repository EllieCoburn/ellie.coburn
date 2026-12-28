import "server-only";
import { ServerClient } from "postmark";

/**
 * Email delivery through Postmark's official SDK, on the default transactional
 * message stream ("outbound"). Used by the inquiry form and the family portal.
 *
 * Credentials come only from the server environment (never NEXT_PUBLIC_):
 *   POSTMARK_SERVER_TOKEN, POSTMARK_FROM_EMAIL, POSTMARK_FROM_NAME, POSTMARK_REPLY_TO
 *
 * Outside a production build (`next dev`, tests) every message is sent with Postmark's
 * sandbox token, POSTMARK_API_TEST: Postmark validates the message and accepts it, but
 * nothing is ever delivered. Real delivery needs a production build (Vercel Preview and
 * Production, or `next start`).
 */

export const MESSAGE_STREAM = "outbound";
export const SANDBOX_TOKEN = "POSTMARK_API_TEST";

export interface PostmarkSender {
  token: string;
  /** "Name <address>", ready for the From header. */
  from: string;
  replyTo?: string;
  sandbox: boolean;
}

export interface PostmarkMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  tag?: string;
}

/** Strip anything that could break or inject an email header. */
export const headerSafe = (s: string, max = 200) => s.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

/** Extracts the bare address from "Name <address>" or returns the input trimmed. */
export const bareAddress = (s: string) => (s.match(/<([^>]+)>/)?.[1] ?? s).trim();

function displayName(name: string) {
  const clean = headerSafe(name, 80).replace(/["\\<>]/g, "");
  return /[(),.:;@[\]]/.test(clean) ? `"${clean}"` : clean;
}

/**
 * The sender, or null when Postmark isn't configured. `fromEmail` overrides
 * POSTMARK_FROM_EMAIL (the portal may use its own address on the same domain).
 */
export function postmarkSender(env: NodeJS.ProcessEnv = process.env, fromEmail?: string): PostmarkSender | null {
  const token = env.POSTMARK_SERVER_TOKEN?.trim();
  const address = bareAddress(fromEmail?.trim() || env.POSTMARK_FROM_EMAIL?.trim() || "");
  if (!token || !address || !address.includes("@")) return null;
  const name = env.POSTMARK_FROM_NAME?.trim() || "Ellie Coburn";
  const sandbox = env.NODE_ENV !== "production";
  const replyTo = env.POSTMARK_REPLY_TO?.trim() || undefined;
  return { token: sandbox ? SANDBOX_TOKEN : token, from: `${displayName(name)} <${address}>`, replyTo, sandbox };
}

type Client = Pick<ServerClient, "sendEmail">;
let clientFactory: (token: string) => Client = (token) => new ServerClient(token, { timeout: 10 });

/** Tests only: replace the Postmark client so nothing reaches the network. */
export function setPostmarkClientFactory(factory: ((token: string) => Client) | null) {
  clientFactory = factory ?? ((token) => new ServerClient(token, { timeout: 10 }));
}

export class DeliveryError extends Error {
  constructor(
    message: string,
    readonly code?: number,
  ) {
    super(message);
  }
}

/**
 * Sends one message. Resolves with Postmark's MessageID only once Postmark has accepted
 * it; throws DeliveryError otherwise. Never logs addresses or content.
 */
export async function sendViaPostmark(sender: PostmarkSender, message: PostmarkMessage): Promise<string> {
  const replyTo = message.replyTo ?? sender.replyTo;
  try {
    const res = await clientFactory(sender.token).sendEmail({
      From: sender.from,
      To: headerSafe(message.to, 254),
      Subject: headerSafe(message.subject),
      HtmlBody: message.html,
      TextBody: message.text,
      ...(replyTo ? { ReplyTo: headerSafe(replyTo, 254) } : {}),
      ...(message.tag ? { Tag: message.tag } : {}),
      MessageStream: MESSAGE_STREAM,
      TrackOpens: false,
    });
    if (res.ErrorCode !== 0) throw new DeliveryError(`Postmark error ${res.ErrorCode}`, res.ErrorCode);
    return res.MessageID;
  } catch (e) {
    if (e instanceof DeliveryError) throw e;
    const code = typeof (e as { code?: unknown })?.code === "number" ? (e as { code: number }).code : undefined;
    throw new DeliveryError(`Postmark request failed${code != null ? ` (${code})` : ""}`, code);
  }
}
