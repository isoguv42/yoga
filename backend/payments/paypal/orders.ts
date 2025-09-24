import type { NextApiRequest, NextApiResponse } from "next";

import { getPayPalClient, paypal } from "./client";

export async function createPayPalOrder(req: NextApiRequest, res: NextApiResponse) {
  try {
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody(req.body);

    const response = await getPayPalClient().execute(request);
    return res.status(200).json(response.result);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: err.message });
  }
}

export async function capturePayPalOrder(req: NextApiRequest, res: NextApiResponse) {
  const { orderId } = req.query;

  if (!orderId || typeof orderId !== "string") {
    return res.status(400).json({ error: "Missing orderId" });
  }

  try {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});
    const response = await getPayPalClient().execute(request);
    return res.status(200).json(response.result);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: err.message });
  }
}

