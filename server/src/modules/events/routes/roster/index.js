import { Router } from "express";
import {
  addEventRosterEntryController,
  applyEventRosterController,
  sendEventRosterEmailController,
  getEventRosterController,
  removeEventRosterEntryController,
  updateEventRosterEntryController,
} from "../../controllers/roster/index.js";

const router = Router();
router.get("/:id/roster", getEventRosterController());
router.post("/:id/roster", addEventRosterEntryController());
router.post("/:id/roster/apply", applyEventRosterController());
router.post("/:id/roster/email", sendEventRosterEmailController());
router.patch("/roster/:entryId", updateEventRosterEntryController());
router.delete("/roster/:entryId", removeEventRosterEntryController());

export default router;
