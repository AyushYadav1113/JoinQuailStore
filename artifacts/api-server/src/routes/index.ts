import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import adminRouter from "./admin.js";
import storesRouter from "./stores.js";
import ratingsRouter from "./ratings.js";
import ownerRouter from "./owner.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/stores", storesRouter);
router.use("/ratings", ratingsRouter);
router.use("/owner", ownerRouter);

export default router;
