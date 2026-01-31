import Midtrans from "midtrans-client";
import { NextResponse } from "next/server";

let snap = new Midtrans.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

export async function POST(request) {
  try {
    const { id, productName, price, customerName } = await request.json();

    let parameter = {
      transaction_details: { order_id: id, gross_amount: price },
      item_details: [
        { id: "BL-CONSULT", price: price, quantity: 1, name: productName },
      ],
      customer_details: { first_name: customerName },
    };

    const token = await snap.createTransactionToken(parameter);
    return NextResponse.json({ token });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
