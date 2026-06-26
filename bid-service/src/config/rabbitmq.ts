import amqp from "amqplib";
import { env } from "./env";

type RabbitConnection = Awaited<ReturnType<typeof amqp.connect>>;
type RabbitChannel = Awaited<ReturnType<RabbitConnection["createChannel"]>>;

let channel: RabbitChannel | null = null;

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

export async function getRabbitChannel() {
  if (channel) {
    return channel;
  }

  const connection = await connectWithRetry();
  channel = await connection.createChannel();
  await channel.assertExchange(env.rabbitMqExchange, "topic", { durable: true });
  return channel;
}

export async function publishEvent(routingKey: string, payload: Record<string, unknown>) {
  const rabbitChannel = await getRabbitChannel();
  rabbitChannel.publish(
    env.rabbitMqExchange,
    routingKey,
    Buffer.from(JSON.stringify({ event: routingKey, ...payload })),
    { persistent: true }
  );
}
