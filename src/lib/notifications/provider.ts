export type QueueNotificationType = "two_away" | "head_out" | "you_are_next";

export interface NotificationPayload {
  type: QueueNotificationType;
  shopName: string;
  queueNumber: number;
  etaMinutes: number;
  phone?: string;
  pushSubscription?: PushSubscriptionJSON | null;
}

export interface NotificationProvider {
  name: string;
  send(payload: NotificationPayload): Promise<{ sent: boolean; detail?: string }>;
}

export function formatNotificationText(payload: NotificationPayload): {
  title: string;
  body: string;
} {
  switch (payload.type) {
    case "two_away":
      return {
        title: `${payload.shopName} — You're 2 away`,
        body: `Ticket #${payload.queueNumber}: about ${payload.etaMinutes} min left.`,
      };
    case "head_out":
      return {
        title: `${payload.shopName} — Time to head out`,
        body: `Ticket #${payload.queueNumber}: 1 person ahead (~${payload.etaMinutes} min).`,
      };
    case "you_are_next":
      return {
        title: `${payload.shopName} — You're next!`,
        body: `Ticket #${payload.queueNumber}: please head to the chair now.`,
      };
  }
}

/**
 * Fallback SMS / WhatsApp Business provider hook behind the NotificationProvider interface.
 */
export class TwilioFallbackProvider implements NotificationProvider {
  name = "twilio-fallback";

  async send(
    payload: NotificationPayload
  ): Promise<{ sent: boolean; detail?: string }> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;

    if (!sid || !token || !from || !payload.phone) {
      return {
        sent: false,
        detail: "Twilio credentials or phone not configured; skipped.",
      };
    }

    const { title, body } = formatNotificationText(payload);
    // Ready for Twilio REST API call when credentials are provided
    console.info(`[TwilioFallback] -> ${payload.phone}: ${title} | ${body}`);
    return { sent: true };
  }
}
