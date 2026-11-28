import { NextRequest, NextResponse } from "next/server";
import { isMidtransConfigured } from "@/lib/supabase/config";
import { getBookingById } from "@/lib/data-layer/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingNumber, amount } = body;

    if (!bookingNumber) {
      return NextResponse.json(
        { success: false, error: "Nomor booking wajib disertakan." },
        { status: 400 }
      );
    }

    const booking = await getBookingById(bookingNumber);
    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Data booking tidak ditemukan." },
        { status: 404 }
      );
    }

    // Amount to charge (Down Payment or Full Amount)
    const grossAmount = Math.round(Number(amount) || booking.downPaymentAmount || booking.totalAmount);

    if (isMidtransConfigured()) {
      const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
      const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
      const snapEndpoint = isProduction
        ? "https://app.midtrans.com/snap/v1/transactions"
        : "https://app.sandbox.midtrans.com/snap/v1/transactions";

      const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;

      const payload = {
        transaction_details: {
          order_id: booking.bookingNumber,
          gross_amount: grossAmount,
        },
        customer_details: {
          first_name: booking.customerName,
          phone: booking.customerPhone,
          email: booking.customerEmail || "customer@arayarent.id",
        },
        item_details: booking.items.map((item) => ({
          id: item.productId,
          price: item.rentalPrice,
          quantity: 1,
          name: item.productName.substring(0, 50),
        })),
      };

      // Add deposit item if present
      if (booking.depositAmount > 0) {
        payload.item_details.push({
          id: "deposit-guarantee",
          price: booking.depositAmount,
          quantity: 1,
          name: "Deposit Jaminan Sewa (Refundable)",
        });
      }

      if (booking.deliveryFee && booking.deliveryFee > 0) {
        payload.item_details.push({
          id: "delivery-fee",
          price: booking.deliveryFee,
          quantity: 1,
          name: "Ongkos Kirim Kurir Makassar",
        });
      }

      const midtransRes = await fetch(snapEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
      });

      const midtransData = await midtransRes.json();

      if (!midtransRes.ok) {
        console.error("[Midtrans Snap API Error]:", midtransData);
        return NextResponse.json(
          { success: false, error: midtransData.error_messages?.[0] || "Gagal membuat transaksi Snap" },
          { status: 502 }
        );
      }

      return NextResponse.json({
        success: true,
        token: midtransData.token,
        redirectUrl: midtransData.redirect_url,
        isProduction,
      });
    }

    // Sandbox / Simulation fallback when credentials not provided yet
    const simulatedToken = `sim-snap-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    return NextResponse.json({
      success: true,
      token: simulatedToken,
      redirectUrl: `https://simulator.sandbox.midtrans.com/snap/v2/vtweb/${simulatedToken}`,
      isSimulation: true,
      message: "Menggunakan mode simulasi pengujian (kredensial MIDTRANS_SERVER_KEY belum diisi).",
    });
  } catch (error: any) {
    console.error("[Snap Token Error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

