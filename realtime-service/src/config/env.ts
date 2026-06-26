import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3005),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "change-me",
  rabbitMqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672",
  rabbitMqExchange: process.env.RABBITMQ_EXCHANGE || "bidpulse_events"
};
