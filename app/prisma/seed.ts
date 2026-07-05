import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PLAN_CATALOG } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  // --- Plans ---
  for (const def of Object.values(PLAN_CATALOG)) {
    const priceId = def.priceEnvVar ? process.env[def.priceEnvVar] || null : null;
    await prisma.plan.upsert({
      where: { tier: def.tier },
      update: {
        name: def.name,
        streamCap: def.streamCap,
        monthlyCents: def.monthlyCents,
        stripePriceId: priceId,
      },
      create: {
        tier: def.tier,
        name: def.name,
        streamCap: def.streamCap,
        monthlyCents: def.monthlyCents,
        stripePriceId: priceId,
      },
    });
  }
  console.log("✓ Seeded plans:", Object.keys(PLAN_CATALOG).join(", "));

  const starter = await prisma.plan.findUniqueOrThrow({ where: { tier: "STARTER" } });
  const pro = await prisma.plan.findUniqueOrThrow({ where: { tier: "PRO" } });

  // --- Admin user ---
  const adminPass = await bcrypt.hash("admin1234", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@livebook.pro" },
    update: { role: "ADMIN", passwordHash: adminPass },
    create: {
      email: "admin@livebook.pro",
      name: "Root Admin",
      role: "ADMIN",
      passwordHash: adminPass,
    },
  });
  console.log("✓ Admin:  admin@livebook.pro / admin1234");

  // --- Demo customer (Pro, active) with a starter workspace ---
  const demoPass = await bcrypt.hash("demo1234", 10);
  const demo = await prisma.user.upsert({
    where: { email: "client-node-09@livebook.pro" },
    update: { passwordHash: demoPass },
    create: {
      email: "client-node-09@livebook.pro",
      name: "Client Node 09",
      role: "CUSTOMER",
      passwordHash: demoPass,
    },
  });

  await prisma.subscription.upsert({
    where: { userId: demo.id },
    update: { planId: pro.id, status: "ACTIVE" },
    create: { userId: demo.id, planId: pro.id, status: "ACTIVE" },
  });
  console.log("✓ Demo:   client-node-09@livebook.pro / demo1234 (Pro plan)");

  // Give the demo user a sample workspace with a couple of streams.
  const existing = await prisma.workspace.findFirst({ where: { userId: demo.id } });
  if (!existing) {
    await prisma.workspace.create({
      data: {
        userId: demo.id,
        name: "Newsroom Wall",
        columns: 2,
        streams: {
          create: [
            {
              kind: "YOUTUBE",
              sourceUrl: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
              embedUrl:
                "https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=1&mute=1&loop=1&playlist=jfKfPfyJRdk&rel=0&modestbranding=1",
              title: "lofi hip hop radio",
              position: 0,
            },
            {
              kind: "YOUTUBE",
              sourceUrl: "https://www.youtube.com/watch?v=21X5lGlDOfg",
              embedUrl:
                "https://www.youtube-nocookie.com/embed/21X5lGlDOfg?autoplay=1&mute=1&loop=1&playlist=21X5lGlDOfg&rel=0&modestbranding=1",
              title: "nature relaxation",
              position: 1,
            },
          ],
        },
      },
    });
    console.log("✓ Sample workspace 'Newsroom Wall' created for demo user");
  }

  // A second free customer to make the admin table interesting.
  const freePass = await bcrypt.hash("free1234", 10);
  const free = await prisma.user.upsert({
    where: { email: "starter-user@example.com" },
    update: {},
    create: {
      email: "starter-user@example.com",
      name: "Starter User",
      role: "CUSTOMER",
      passwordHash: freePass,
    },
  });
  await prisma.subscription.upsert({
    where: { userId: free.id },
    update: {},
    create: { userId: free.id, planId: starter.id, status: "ACTIVE" },
  });

  console.log("\nSeed complete. Admin id:", admin.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
