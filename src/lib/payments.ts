import "server-only";
import { tx } from "./db";
import { markPaid } from "./booking";
import { placeholders } from "./config";
import type { Registration, Story } from "./types";

/**
 * Payment boundary. v1 is manual (Bit / PayBox link per story, admin marks paid).
 * An Israeli card provider can be added later by implementing PaymentProvider
 * and switching `provider` below; booking logic does not change.
 */
export interface PaymentIntent {
  kind: "manual" | "hosted";
  url: string | null;
  note: string;
  amountIls: number;
}

export interface PaymentProvider {
  createPaymentIntent(story: Story, registration: Registration): Promise<PaymentIntent>;
}

const manualProvider: PaymentProvider = {
  async createPaymentIntent(story, registration) {
    return {
      kind: "manual",
      url: story.payment_url || null,
      note: story.payment_note || (story.payment_url ? "" : placeholders.payment),
      amountIls: story.price_ils * registration.party_size,
    };
  },
};

const provider: PaymentProvider = manualProvider;

export function createPaymentIntent(story: Story, registration: Registration) {
  return provider.createPaymentIntent(story, registration);
}

/** Confirms payment: in v1 called by the admin; later by a verified provider webhook. */
export async function confirmPayment(registrationId: string, now = new Date()) {
  return markPaid(tx, registrationId, now);
}
