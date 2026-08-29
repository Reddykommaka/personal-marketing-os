"use server";

import {
  createPayment,
  updatePayment,
} from "@/lib/data/payments";

export async function createPaymentAction(
  input: Parameters<typeof createPayment>[0],
) {
  return createPayment(input);
}

export async function updatePaymentAction(
  paymentId: string,
  input: Parameters<typeof updatePayment>[1],
) {
  return updatePayment(paymentId, input);
}
