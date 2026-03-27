import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, storesTable, ratingsTable } from "@workspace/db/schema";
import { eq, ilike, and, avg, count, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { z } from "zod";

const router: IRouter = Router();

router.use(requireAuth, requireRole("admin"));

const createUserSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().max(400),
  password: z
    .string()
    .min(8)
    .max(16)
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[^a-zA-Z0-9]/, "Must contain at least one special character"),
  role: z.enum(["admin", "user", "store_owner"]),
});

router.get("/stats", async (_req, res) => {
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [storeCount] = await db.select({ count: count() }).from(storesTable);
  const [ratingCount] = await db.select({ count: count() }).from(ratingsTable);

  res.json({
    totalUsers: userCount?.count ?? 0,
    totalStores: storeCount?.count ?? 0,
    totalRatings: ratingCount?.count ?? 0,
  });
});

router.get("/users", async (req, res) => {
  const { name, email, address, role, sortBy, sortOrder } = req.query as Record<string, string>;

  const conditions = [];
  if (name) conditions.push(ilike(usersTable.name, `%${name}%`));
  if (email) conditions.push(ilike(usersTable.email, `%${email}%`));
  if (address) conditions.push(ilike(usersTable.address, `%${address}%`));
  if (role && ["admin", "user", "store_owner"].includes(role)) {
    conditions.push(eq(usersTable.role, role as "admin" | "user" | "store_owner"));
  }

  const users = await db
    .select()
    .from(usersTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const usersWithRatings = await Promise.all(
    users.map(async (user) => {
      let storeRating: number | null = null;
      if (user.role === "store_owner") {
        const [store] = await db
          .select({ id: storesTable.id })
          .from(storesTable)
          .where(eq(storesTable.ownerId, user.id));
        if (store) {
          const [avgResult] = await db
            .select({ avg: avg(ratingsTable.rating) })
            .from(ratingsTable)
            .where(eq(ratingsTable.storeId, store.id));
          storeRating = avgResult?.avg ? parseFloat(avgResult.avg) : null;
        }
      }
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        storeRating,
      };
    })
  );

  let sorted = usersWithRatings;
  if (sortBy) {
    sorted = [...usersWithRatings].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortBy];
      const bVal = (b as Record<string, unknown>)[sortBy];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortOrder === "desc"
          ? bVal.localeCompare(aVal)
          : aVal.localeCompare(bVal);
      }
      return 0;
    });
  }

  res.json(sorted);
});

router.post("/users", async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const { name, email, address, password, role } = parsed.data;

  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (existing.length > 0) {
    res.status(400).json({ error: "Validation error", message: "Email already in use" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db
    .insert(usersTable)
    .values({ name, email, address, passwordHash, role })
    .returning();

  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    createdAt: user.createdAt,
  });
});

router.get("/users/:userId", async (req, res) => {
  const userId = parseInt(req.params["userId"] ?? "");
  if (isNaN(userId)) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));

  if (!user) {
    res.status(404).json({ error: "Not found", message: "User not found" });
    return;
  }

  let storeRating: number | null = null;
  if (user.role === "store_owner") {
    const [store] = await db
      .select({ id: storesTable.id })
      .from(storesTable)
      .where(eq(storesTable.ownerId, user.id));
    if (store) {
      const [avgResult] = await db
        .select({ avg: avg(ratingsTable.rating) })
        .from(ratingsTable)
        .where(eq(ratingsTable.storeId, store.id));
      storeRating = avgResult?.avg ? parseFloat(avgResult.avg) : null;
    }
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    createdAt: user.createdAt,
    storeRating,
  });
});

export default router;
