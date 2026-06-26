import cors from "cors";
import express from "express";
import http from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { env } from "./config/env";
import { consumeEvents } from "./config/rabbitmq";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.clientOrigin,
    credentials: true
  }
});

app.use(cors({ origin: env.clientOrigin }));
app.get("/health", (_req, res) => res.json({ service: "realtime-service", status: "ok" }));

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as any;
    socket.data.user = payload;
    socket.join(`user:${payload.userId}`);
    return next();
  } catch {
    return next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  socket.on("join_auction_room", (auctionId: string) => {
    socket.join(`auction:${auctionId}`);
  });

  socket.on("leave_auction_room", (auctionId: string) => {
    socket.leave(`auction:${auctionId}`);
  });
});

consumeEvents(async (event) => {
  if (event.event === "bid.placed") {
    io.to(`auction:${event.auctionId}`).emit("new_bid", {
      auctionId: event.auctionId,
      userId: event.userId,
      bidderName: event.bidderName,
      amount: event.amount,
      createdAt: event.createdAt
    });

    if (event.previousHighestBidderId) {
      io.to(`user:${event.previousHighestBidderId}`).emit("notification", {
        type: "OUTBID",
        message: event.bidderName ? `${event.bidderName} outbid you.` : "You have been outbid.",
        auctionId: event.auctionId
      });
    }
  }

  if (event.event === "auction.started") {
    io.to(`auction:${event.id}`).emit("auction_started", event);
  }

  if (event.event === "auction.ended") {
    io.to(`auction:${event.id}`).emit("auction_ended", event);
    if (event.winnerId) {
      io.to(`user:${event.winnerId}`).emit("notification", {
        type: "AUCTION_WON",
        message: "You won the auction.",
        auctionId: event.id
      });
    }
  }
}).catch((error) => {
  console.error("RabbitMQ consumer failed", error);
});

server.listen(env.port, () => {
  console.log(`realtime-service listening on port ${env.port}`);
});
