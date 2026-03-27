import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ratingsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { z } from "zod";

const router: IRouter = Router();

const submitRatingSchema = z.object({
  storeId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = submitRatingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const { storeId, rating } = parsed.data;
  const userId = req.user!.userId;

  const [existing] = await db
    .select()
    .from(ratingsTable)
    .where(
      and(eq(ratingsTable.userId, userId), eq(ratingsTable.storeId, storeId))
    );

  if (existing) {
    const [updated] = await db
      .update(ratingsTable)
      .set({ rating, updatedAt: new Date() })
      .where(eq(ratingsTable.id, existing.id))
      .returning();
    res.json(updated);
  } else {
    const [created] = await db
      .insert(ratingsTable)
      .values({ userId, storeId, rating })
      .returning();
    res.json(created);
  }
});

export default router;
