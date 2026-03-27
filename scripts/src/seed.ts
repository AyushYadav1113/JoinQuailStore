import { db } from "@workspace/db";
import { usersTable, storesTable, ratingsTable } from "@workspace/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const adminEmail = "admin@example.com";
  const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, adminEmail));
  if (existing.length > 0) {
    console.log("Database already seeded, skipping.");
    process.exit(0);
  }

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const ownerHash = await bcrypt.hash("Owner@123", 10);
  const userHash = await bcrypt.hash("User@1234", 10);

  const [admin] = await db.insert(usersTable).values({
    name: "System Administrator User",
    email: "admin@example.com",
    address: "123 Admin Street, City, State 12345",
    passwordHash: adminHash,
    role: "admin",
  }).returning();

  const [owner1] = await db.insert(usersTable).values({
    name: "Downtown Coffee Shop Owner",
    email: "owner@coffeeshop.com",
    address: "456 Main Street, Downtown, City 67890",
    passwordHash: ownerHash,
    role: "store_owner",
  }).returning();

  const [owner2] = await db.insert(usersTable).values({
    name: "Riverside Bakery Store Owner",
    email: "owner@riverside.com",
    address: "789 River Road, Riverside, City 11111",
    passwordHash: ownerHash,
    role: "store_owner",
  }).returning();

  const [user1] = await db.insert(usersTable).values({
    name: "Regular Customer John Doe",
    email: "john@example.com",
    address: "321 Oak Avenue, Suburb, City 22222",
    passwordHash: userHash,
    role: "user",
  }).returning();

  const [user2] = await db.insert(usersTable).values({
    name: "Regular Customer Jane Smith",
    email: "jane@example.com",
    address: "654 Pine Street, Uptown, City 33333",
    passwordHash: userHash,
    role: "user",
  }).returning();

  const [user3] = await db.insert(usersTable).values({
    name: "Regular Customer Bob Wilson",
    email: "bob@example.com",
    address: "987 Elm Street, Midtown, City 44444",
    passwordHash: userHash,
    role: "user",
  }).returning();

  const [store1] = await db.insert(storesTable).values({
    name: "Downtown Coffee Hub",
    email: "contact@downtowncoffee.com",
    address: "456 Main Street, Downtown, City 67890",
    ownerId: owner1.id,
  }).returning();

  const [store2] = await db.insert(storesTable).values({
    name: "Riverside Artisan Bakery",
    email: "hello@riversidebakery.com",
    address: "789 River Road, Riverside, City 11111",
    ownerId: owner2.id,
  }).returning();

  const [store3] = await db.insert(storesTable).values({
    name: "The Tech Gadget Emporium",
    email: "info@techgadgets.com",
    address: "100 Innovation Drive, Tech District, City 55555",
    ownerId: null,
  }).returning();

  const [store4] = await db.insert(storesTable).values({
    name: "Green Organic Grocery Market",
    email: "shop@greenorganic.com",
    address: "200 Garden Lane, Green District, City 66666",
    ownerId: null,
  }).returning();

  await db.insert(ratingsTable).values([
    { userId: user1.id, storeId: store1.id, rating: 5 },
    { userId: user2.id, storeId: store1.id, rating: 4 },
    { userId: user3.id, storeId: store1.id, rating: 5 },
    { userId: user1.id, storeId: store2.id, rating: 4 },
    { userId: user2.id, storeId: store2.id, rating: 3 },
    { userId: user1.id, storeId: store3.id, rating: 4 },
    { userId: user3.id, storeId: store3.id, rating: 5 },
    { userId: user2.id, storeId: store4.id, rating: 4 },
  ]);

  console.log("✅ Seeding complete!");
  console.log("\nDemo Accounts:");
  console.log("Admin:       admin@example.com / Admin@123");
  console.log("Store Owner: owner@coffeeshop.com / Owner@123");
  console.log("Store Owner: owner@riverside.com / Owner@123");
  console.log("Normal User: john@example.com / User@1234");
  console.log("Normal User: jane@example.com / User@1234");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
