import { PrismaClient, AuctionCategory, AuctionStatus } from "@prisma/client";

const prisma = new PrismaClient();

const ALICE_ID = "00000000-0000-0000-0000-000000000001";
const BOB_ID = "00000000-0000-0000-0000-000000000002";

async function main() {
  const count = await prisma.auction.count();
  if (count > 0) {
    console.log("seed: auctions already exist, skipping.");
    return;
  }

  const now = new Date();
  const in2h = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const in45min = new Date(now.getTime() + 45 * 60 * 1000);
  const past = new Date(now.getTime() - 60 * 60 * 1000);
  const pastStart = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  await prisma.auction.createMany({
    data: [
      {
        title: "Vintage Leica M3 Camera",
        description:
          "A stunning 1958 chrome Leica M3 rangefinder in excellent condition. Comes with original leather case and 50mm Summicron lens. A true collector's piece.",
        startingPrice: 1200,
        currentPrice: 2400,
        durationMinutes: 120,
        status: AuctionStatus.ACTIVE,
        category: AuctionCategory.COLLECTIBLES,
        ownerId: ALICE_ID,
        ownerName: "Alice Smith",
        startTime: now,
        endTime: in2h,
        imageUrl:
          "https://images.unsplash.com/photo-1516724562728-afc824a36e84?w=800&q=80",
      },
      {
        title: "Mechanical Keyboard — GMK Laser",
        description:
          "Limited edition GMK Laser keycap set on a KBD75v2 aluminum keyboard. Cherry MX Clears, lubed and filmed. Near-perfect condition.",
        startingPrice: 150,
        currentPrice: 310,
        durationMinutes: 45,
        status: AuctionStatus.ACTIVE,
        category: AuctionCategory.ELECTRONICS,
        ownerId: BOB_ID,
        ownerName: "Bob Jones",
        startTime: now,
        endTime: in45min,
        imageUrl:
          "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
      },
      {
        title: "Air Jordan 1 Retro High OG — Size 10",
        description:
          "Brand new, unworn pair of Air Jordan 1 Retro High OG (2023). Original box included. Authenticated. Never worn.",
        startingPrice: 250,
        currentPrice: 250,
        durationMinutes: 180,
        status: AuctionStatus.DRAFT,
        category: AuctionCategory.FASHION,
        ownerId: ALICE_ID,
        ownerName: "Alice Smith",
        imageUrl:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
      },
      {
        title: "Original Oil Painting — Coastal Sunset",
        description:
          "Original 24×36 inch oil on canvas by independent artist. Signed and dated. Ready to hang, no frame required.",
        startingPrice: 400,
        currentPrice: 650,
        durationMinutes: 60,
        status: AuctionStatus.ENDED,
        category: AuctionCategory.ART,
        ownerId: BOB_ID,
        ownerName: "Bob Jones",
        winnerId: ALICE_ID,
        winnerName: "Alice Smith",
        startTime: pastStart,
        endTime: past,
        imageUrl:
          "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80",
      },
    ],
  });

  console.log("seed: created 4 sample auctions.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
