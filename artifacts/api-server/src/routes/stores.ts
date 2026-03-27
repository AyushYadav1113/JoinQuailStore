import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { storesTable, ratingsTable, usersTable } from "@workspace/db/schema";
import { eq, ilike, and, avg, count, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { z } from "zod";

const router: IRouter = Router();

const createStoreSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  address: z.string().min(1),
  ownerId: z.number().int().optional().nullable(),
});

async function getStoreWithRating(storeId: number) {
  const [store] = await db
    .select()
    .from(storesTable)
    .where(eq(storesTable.id, storeId));
  if (!store) return null;

  const [ratingStats] = await db
    .select({
      avg: avg(ratingsTable.rating),
      total: count(ratingsTable.id),
    })
    .from(ratingsTable)
    .where(eq(ratingsTable.storeId, storeId));

  return {
    ...store,
    averageRating: ratingStats?.avg ? parseFloat(ratingStats.avg) : 0,
    totalRatings: ratingStats?.total ?? 0,
  };
}

router.get("/", requireAuth, async (req, res) => {
  const { name, address, sortBy, sortOrder } = req.query as Record<string, string>;

  const conditions = [];
  if (name) conditions.push(ilike(storesTable.name, `%${name}%`));
  if (address) conditions.push(ilike(storesTable.address, `%${address}%`));

  const stores = await db
    .select()
    .from(storesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const userId = req.user!.userId;

  const storesWithRatings = await Promise.all(
    stores.map(async (store) => {
      const [ratingStats] = await db
        .select({
          avg: avg(ratingsTable.rating),
          total: count(ratingsTable.id),
        })
        .from(ratingsTable)
        .where(eq(ratingsTable.storeId, store.id));

      const [userRating] = await db
        .select({ rating: ratingsTable.rating })
        .from(ratingsTable)
        .where(
          and(
            eq(ratingsTable.storeId, store.id),
            eq(ratingsTable.userId, userId)
          )
        );

      return {
        ...store,
        averageRating: ratingStats?.avg ? parseFloat(ratingStats.avg) : 0,
        totalRatings: ratingStats?.total ?? 0,
        userRating: userRating?.rating ?? null,
      };
    })
  );

  let sorted = storesWithRatings;
  if (sortBy === "name") {
    sorted = [...storesWithRatings].sort((a, b) =>
      sortOrder === "desc"
        ? b.name.localeCompare(a.name)
        : a.name.localeCompare(b.name)
    );
  } else if (sortBy === "rating") {
    sorted = [...storesWithRatings].sort((a, b) =>
      sortOrder === "desc"
        ? b.averageRating - a.averageRating
        : a.averageRating - b.averageRating
    );
  }

  res.json(sorted);
});

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = createStoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const { name, email, address, ownerId } = parsed.data;

  const [store] = await db
    .insert(storesTable)
    .values({ name, email, address, ownerId: ownerId ?? null })
    .returning();

  const storeWithRating = await getStoreWithRating(store.id);
  res.status(201).json(storeWithRating);
});

router.get("/:storeId", requireAuth, async (req, res) => {
  const storeId = parseInt(req.params["storeId"] ?? "");
  if (isNaN(storeId)) {
    res.status(400).json({ error: "Invalid store ID" });
    return;
  }
  const store = await getStoreWithRating(storeId);
  if (!store) {
    res.status(404).json({ error: "Not found", message: "Store not found" });
    return;
  }
  res.json(store);
});

router.get("/:storeId/ratings", requireAuth, async (req, res) => {
  const storeId = parseInt(req.params["storeId"] ?? "");
  if (isNaN(storeId)) {
    res.status(400).json({ error: "Invalid store ID" });
    return;
  }

  const { sortBy, sortOrder } = req.query as Record<string, string>;

  const ratings = await db
    .select({
      id: ratingsTable.id,
      userId: ratingsTable.userId,
      storeId: ratingsTable.storeId,
      rating: ratingsTable.rating,
      createdAt: ratingsTable.createdAt,
      updatedAt: ratingsTable.updatedAt,
      userName: usersTable.name,
      userEmail: usersTable.email,
    })
    .from(ratingsTable)
    .innerJoin(usersTable, eq(ratingsTable.userId, usersTable.id))
    .where(eq(ratingsTable.storeId, storeId));

  let sorted = ratings;
  if (sortBy === "userName") {
    sorted = [...ratings].sort((a, b) =>
      sortOrder === "desc"
        ? b.userName.localeCompare(a.userName)
        : a.userName.localeCompare(b.userName)
    );
  } else if (sortBy === "email") {
    sorted = [...ratings].sort((a, b) =>
      sortOrder === "desc"
        ? b.userEmail.localeCompare(a.userEmail)
        : a.userEmail.localeCompare(b.userEmail)
    );
  } else if (sortBy === "rating") {
    sorted = [...ratings].sort((a, b) =>
      sortOrder === "desc" ? b.rating - a.rating : a.rating - b.rating
    );
  }

  res.json(sorted);
});

export default router;
