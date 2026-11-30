import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getClientBySlug } from "@/lib/get-client";
import { isPastEvent } from "@/lib/event-date";

export const dynamic = "force-dynamic";

const HOLD_MINUTES = 10;

export async function POST(request: Request) {
  const { eventId, boothId, name, phone, email, bottleAck, boothUnderName, clientSlug } =
    await request.json();

  // a. Require bottle minimum acknowledgement
  if (!bottleAck) {
    return NextResponse.json(
      { error: "bottle_ack_required" },
      { status: 400 }
    );
  }

  let clientId: string;
  if (clientSlug) {
    const client = await getClientBySlug(clientSlug);
    if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 });
    clientId = client.id;
  } else {
    clientId = process.env.CLIENT_ID!;
  }

  // Gate: reject if VIP is not enabled for this event
  const { data: eventCheck } = await supabaseAdmin
    .from("events")
    .select("vip_enabled, event_date, vip_fee")
    .eq("id", eventId)
    .eq("client_id", clientId)
    .single();

  if (!eventCheck?.vip_enabled) {
    return NextResponse.json({ error: "vip_not_enabled" }, { status: 403 });
  }

  if (isPastEvent(eventCheck.event_date)) {
    return NextResponse.json({ error: "event_ended" }, { status: 403 });
  }

  // Gate: reject if booth is not online-bookable
  const { data: boothCheck } = await supabaseAdmin
    .from("booths")
    .select("booking_mode")
    .eq("id", boothId)
    .eq("client_id", clientId)
    .single();

  if (!boothCheck || boothCheck.booking_mode !== "online") {
    return NextResponse.json({ error: "booth_not_bookable" }, { status: 403 });
  }

  // Snapshot the event's VIP fee onto the reservation
  const vipFee = Number(eventCheck.vip_fee);
  if (!Number.isFinite(vipFee) || vipFee <= 0) {
    console.error("Invalid vip_fee for event", eventId, eventCheck.vip_fee);
    return NextResponse.json({ error: "invalid_vip_fee" }, { status: 500 });
  }

  // b. Find-or-create customer by phone
  const { data: existingCustomer } = await supabaseAdmin
    .from("customers")
    .select("id")
    .eq("client_id", clientId)
    .eq("phone", phone)
    .maybeSingle();

  let customerId: string;
  if (existingCustomer) {
    customerId = existingCustomer.id as string;
  } else {
    const { data: newCustomer, error: custErr } = await supabaseAdmin
      .from("customers")
      .insert({ client_id: clientId, full_name: name, phone, email })
      .select("id")
      .single();

    if (custErr || !newCustomer) {
      console.error("Customer upsert failed", custErr);
      return NextResponse.json(
        { error: "customer_error" },
        { status: 500 }
      );
    }
    customerId = newCustomer.id as string;
  }

  // c. Expire any stale held rows for this booth+event
  await supabaseAdmin
    .from("reservations")
    .update({ status: "expired" })
    .eq("client_id", clientId)
    .eq("event_id", eventId)
    .eq("booth_id", boothId)
    .eq("status", "held")
    .lt("hold_expires_at", new Date().toISOString());

  // d. INSERT the new hold
  const holdExpiresAt = new Date(
    Date.now() + HOLD_MINUTES * 60 * 1000
  ).toISOString();

  const { data: reservation, error: insertErr } = await supabaseAdmin
    .from("reservations")
    .insert({
      client_id: clientId,
      event_id: eventId,
      booth_id: boothId,
      customer_id: customerId,
      fee: vipFee,
      entries_included: 8,
      bottle_min_ack: true,
      booth_under_name: boothUnderName || null,
      status: "held",
      hold_expires_at: holdExpiresAt,
    })
    .select("id")
    .single();

  if (insertErr) {
    if (
      (insertErr as unknown as { code?: string }).code === "23505"
    ) {
      return NextResponse.json({ error: "booth_taken" }, { status: 409 });
    }
    console.error("Reservation insert failed", insertErr);
    return NextResponse.json({ error: "reserve_error" }, { status: 500 });
  }

  return NextResponse.json({
    reservationId: reservation.id,
    holdExpiresAt,
  });
}
