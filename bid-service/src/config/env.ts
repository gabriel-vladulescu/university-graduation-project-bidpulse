import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3003),
  auctionServiceUrl: process.env.AUCTION_SERVICE_URL || "http://localhost:3002",
  rabbitMqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672",
  rabbitMqExchange: process.env.RABBITMQ_EXCHANGE || "bidpulse_events"
};
