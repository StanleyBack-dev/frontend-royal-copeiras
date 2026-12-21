import { Router } from "express";
import getRoutes from "./routes/get/index.js";
import updateRoutes from "./routes/update/index.js";
import rosterRoutes from "./routes/roster/index.js";

const router = Router();
// Roster first: its paths are more specific than "/:id".
router.use("/", rosterRoutes);
router.use("/", getRoutes);
router.use("/", updateRoutes);

export default router;
