import axios from "axios";
import { Response } from "express";
import FormData from "form-data";
import { env } from "../config/env";
import { GatewayRequest, getUserHeaders } from "../middlewares/auth";

export async function uploadAuctionImage(req: GatewayRequest, res: Response) {
  const file = (req as any).file;
  if (!file) {
    return res.status(400).json({ message: "Image file is required" });
  }

  try {
    const form = new FormData();
    form.append("image", file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype
    });

    const response = await axios.post(`${env.auctionServiceUrl}/auctions/images`, form, {
      headers: {
        ...form.getHeaders(),
        ...getUserHeaders(req)
      }
    });

    return res.status(response.status).json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    return res.status(status).json(error.response?.data || { message: error.message });
  }
}
