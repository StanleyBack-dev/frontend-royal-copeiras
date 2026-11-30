import { Router } from "express";
import { getVersionController } from "./controllers/get-version.controller.js";

const router = Router();
router.get("/", getVersionController());

export default router;
