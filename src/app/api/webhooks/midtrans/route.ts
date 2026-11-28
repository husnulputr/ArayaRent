import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { isMidtransConfigured } from "@/lib/supabase/config";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { updateBookingStatus } from "@/lib/data-layer/store";

export async function POST(req: NextRequest) {
  try {
    let payload: any;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ message: "Payload JSON tidak valid atau kosong." }, { status: 400 });
    }

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      transaction_id,
      payment_type,
    } = payload;

    if (!order_id || !status_code || !gross_amount || !signature_key) {
      return NextResponse.json({ message: "Invalid payload format" }, { status: 400 });
    }

    // 1. Signature Verification
    if (isMidtransConfigured()) {
      const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
      const expectedSignature = crypto
        .createHash("sha512")
        .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
        .digest("hex");

      if (signature_key !== expectedSignature) {
        return NextResponse.json({ message: "Invalid signature key" }, { status: 403 });
      }
    } else {
      console.warn("[Midtrans Webhook] Running in sandbox/unconfigured mode; signature bypass for dev test.");
    }

    // 2. Determine normalized payment status
    let paymentStatus: "paid" | "pending" | "failed" | "expired" = "pending";
    let bookingStatus: "confirmed" | "pending" | "cancelled" = "pending";

    if (transaction_status === "capture") {
      if (fraud_status === "accept") {
        paymentStatus = "paid";
        bookingStatus = "confirmed";
      }
    } else if (transaction_status === "settlement") {
      paymentStatus = "paid";
      bookingStatus = "confirmed";
    } else if (transaction_status === "cancel" || transaction_status === "deny") {
      paymentStatus = "failed";
      bookingStatus = "cancelled";
    } else if (transaction_status === "expire") {
      paymentStatus = "expired";
      bookingStatus = "cancelled";
    } else if (transaction_status === "pending") {
      paymentStatus = "pending";
      bookingStatus = "pending";
    }

    // 3. Database update via Supabase service client if configured
    const supabase = getSupabaseServiceClient();
    if (supabase) {
      // Idempotency check in payment_events
      const { data: existingEvent } = await supabase
        .from("payment_events")
        .select("id")
        .eq("status", transaction_status)
        .eq("payload->>transaction_id", transaction_id)
        .maybeSingle();

      if (existingEvent) {
        return NextResponse.json({ message: "Event already processed (idempotent duplicate)" }, { status: 200 });
      }

      // Update payments table
      await supabase
        .from("payments")
        .update({
          payment_status: paymentStatus,
          payment_method: payment_type,
          transaction_id,
          paid_at: paymentStatus === "paid" ? new Date().toISOString() : null,
          raw_response: payload,
        })
        .eq("transaction_id", transaction_id);

      // Update bookings table
      await supabase
        .from("bookings")
        .update({
          payment_status: paymentStatus,
          booking_status: bookingStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("booking_number", order_id);

      // Record event log
      await supabase.from("payment_events").insert({
        event_type: "midtrans_notification",
        status: transaction_status,
        payload,
      });
    } else {
      // Fallback for store data layer (localStorage/in-memory)
      await updateBookingStatus(order_id, {
        paymentStatus,
        bookingStatus,
        adminNotes: `Webhook Midtrans: status transaksi ${transaction_status} (${payment_type}).`,
      });
    }

    return NextResponse.json({
      status: "success",
      order_id,
      paymentStatus,
      bookingStatus,
    });
  } catch (error) {
    console.error("[Midtrans Webhook Error]:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
