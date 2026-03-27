import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { storesTable, ratingsTable, usersTable } from "@workspace/db/schema";
import { eq, avg, count } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/dashboard", requireAuth, requireRole("store_owner"), async (req, res) => {
  const userId = req.user!.userId;

  const [store] = await db
    .select()
    .from(storesTable)
    .where(eq(storesTable.ownerId, userId));

  if (!store) {
    res.status(404).json({ error: "Not found", message: "No store found for this owner" });
    return;
  }

  const [ratingStats] = await db
    .select({
      avg: avg(ratingsTable.rating),
      total: count(ratingsTable.id),
    })
    .from(ratingsTable)
    .where(eq(ratingsTable.storeId, store.id));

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
    .where(eq(ratingsTable.storeId, store.id));

  res.json({
    store: {
      ...store,
      averageRating: ratingStats?.avg ? parseFloat(ratingStats.avg) : 0,
      totalRatings: ratingStats?.total ?? 0,
    },
    ratings,
  });
});

export default router;
