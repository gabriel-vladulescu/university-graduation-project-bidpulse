import axios, { Method } from "axios";
import { Response } from "express";
import { GatewayRequest, getUserHeaders } from "../middlewares/auth";

export function proxyRequest(baseUrl: string, targetPath: string, method: Method) {
  return async (req: GatewayRequest, res: Response) => {
    try {
      const response = await axios.request({
        method,
        url: `${baseUrl}${targetPath.replace(/:([A-Za-z0-9_]+)/g, (_, key) => req.params[key])}`,
        data: req.body,
        params: req.query,
        headers: getUserHeaders(req)
      });

      return res.status(response.status).json(response.data);
    } catch (error: any) {
      const status = error.response?.status || 500;
      return res.status(status).json(error.response?.data || { message: error.message });
    }
  };
}
