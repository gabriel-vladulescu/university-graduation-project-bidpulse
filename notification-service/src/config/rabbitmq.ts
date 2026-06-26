import amqp from "amqplib";
import { env } from "./env";

type RabbitConnection = Awaited<ReturnType<typeof amqp.connect>>;

async function connectWithRetry(retries = 20): Promise<RabbitConnection> {
  try {
    return await amqp.connect(env.rabbitMqUrl);
  } catch (error) {
    if (retries <= 0) {
      throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
    return connectWithRetry(retries - 1);
  }
}

export async function consumeEvents(handler: (event: any) => Promise<void>) {
  const connection = await connectWithRetry();
  const channel = await connection.createChannel();
  await channel.assertExchange(env.rabbitMqExchange, "topic", { durable: true });

  const queue = await channel.assertQueue("notification-service-events", { durable: true });
  await channel.bindQueue(queue.queue, env.rabbitMqExchange, "bid.placed");
  await channel.bindQueue(queue.queue, env.rabbitMqExchange, "auction.started");
  await channel.bindQueue(queue.queue, env.rabbitMqExchange, "auction.ended");

  channel.consume(queue.queue, async (message) => {
    if (!message) {
      return;
    }

    try {
      await handler(JSON.parse(message.content.toString()));
      channel.ack(message);
    } catch (error) {
      console.error("Notification event handling failed", error);
      channel.nack(message, false, false);
    }
  });
}
