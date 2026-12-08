import { Router } from "express";
import { getListFilterOptionsController } from "./controllers/get-list-filter-options.controller.js";

const router = Router();

router.get("/:list", getListFilterOptionsController());

export default router;
