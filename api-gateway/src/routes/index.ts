import { Router } from "express";
import { env } from "../config/env";
import { requireJwt } from "../middlewares/auth";
import { uploadMemoryImage } from "../middlewares/upload";
import { proxyRequest } from "./proxy";
import { uploadAuctionImage } from "./uploadProxy";

export const apiRoutes = Router();

apiRoutes.post("/auth/register", proxyRequest(env.authServiceUrl, "/auth/register", "POST"));
apiRoutes.post("/auth/login", proxyRequest(env.authServiceUrl, "/auth/login", "POST"));
apiRoutes.get("/auth/me", requireJwt, proxyRequest(env.authServiceUrl, "/auth/me", "GET"));

apiRoutes.post("/auctions", requireJwt, proxyRequest(env.auctionServiceUrl, "/auctions", "POST"));
apiRoutes.post("/auctions/images", requireJwt, uploadMemoryImage.single("image"), uploadAuctionImage);
apiRoutes.get("/auctions", proxyRequest(env.auctionServiceUrl, "/auctions", "GET"));
apiRoutes.get("/auctions/:id", proxyRequest(env.auctionServiceUrl, "/auctions/:id", "GET"));
apiRoutes.patch("/auctions/:id/start", requireJwt, proxyRequest(env.auctionServiceUrl, "/auctions/:id/start", "PATCH"));
apiRoutes.patch("/auctions/:id/end", requireJwt, proxyRequest(env.auctionServiceUrl, "/auctions/:id/end", "PATCH"));

apiRoutes.post("/bids", requireJwt, proxyRequest(env.bidServiceUrl, "/bids", "POST"));
apiRoutes.get("/bids/auction/:auctionId", proxyRequest(env.bidServiceUrl, "/bids/auction/:auctionId", "GET"));
apiRoutes.get("/bids/user/:userId", requireJwt, proxyRequest(env.bidServiceUrl, "/bids/user/:userId", "GET"));

apiRoutes.get("/notifications", requireJwt, proxyRequest(env.notificationServiceUrl, "/notifications", "GET"));
apiRoutes.patch("/notifications/:id/read", requireJwt, proxyRequest(env.notificationServiceUrl, "/notifications/:id/read", "PATCH"));
