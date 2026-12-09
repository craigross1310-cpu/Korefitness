import "server-only";
import { getStripe } from "./stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/database.types";

export async function ensureCustomer(profile: Tables<"profiles">) {
  if (profile.stripe_customer_id) return profile.stripe_customer_id;
  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email: profile.email,
    name: profile.full_name || undefined,
    phone: profile.phone || undefined,
    metadata: { user_id: profile.id },
  });
  const db = createServiceClient();
  await db.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", profile.id);
  return customer.id;
}
