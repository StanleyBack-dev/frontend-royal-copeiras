import { GetEventRosterService } from "../../services/roster/get-event-roster.service.js";
import { AddEventRosterEntryService } from "../../services/roster/add-event-roster-entry.service.js";
import { UpdateEventRosterEntryService } from "../../services/roster/update-event-roster-entry.service.js";
import { RemoveEventRosterEntryService } from "../../services/roster/remove-event-roster-entry.service.js";
import { ApplyEventRosterService } from "../../services/roster/apply-event-roster.service.js";
import { SendEventRosterEmailService } from "../../services/roster/send-event-roster-email.service.js";
import { getAuthContext } from "../../../../shared/auth/get-user-id.js";
import { HttpError } from "../../../../shared/http/http-error.js";

// The UI speaks the lowercase status; the GraphQL enum uses the upper keys.
const STATUS_TO_GRAPHQL_ENUM = {
  invited: "INVITED",
  confirmed: "CONFIRMED",
  declined: "DECLINED",
};

function toContext(auth, req) {
  return {
    authorization: auth.authorization,
    cookieHeader: auth.cookieHeader,
    requestId: req.requestId,
  };
}

function sendError(res, error) {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  res.status(statusCode).json({ error: error.message || "Unknown error" });
}

/** Keeps only the fields the backend accepts, so stray keys never reach it. */
function pickUpdateInput(body = {}) {
  const input = {};
  if (typeof body.idBudgetItems === "string") {
    input.idBudgetItems = body.idBudgetItems;
  }
  if (typeof body.status === "string" && STATUS_TO_GRAPHQL_ENUM[body.status]) {
    input.status = STATUS_TO_GRAPHQL_ENUM[body.status];
  }
  if (typeof body.isReserve === "boolean") {
    input.isReserve = body.isReserve;
  }
  if (typeof body.notes === "string") {
    input.notes = body.notes;
  }
  return input;
}

export function getEventRosterController() {
  const service = new GetEventRosterService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await service.execute(
        auth.userId,
        req.params.id,
        toContext(auth, req),
      );
      res.json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}

export function addEventRosterEntryController() {
  const service = new AddEventRosterEntryService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const body = req.body ?? {};
      const data = await service.execute(
        auth.userId,
        {
          idEvents: req.params.id,
          idBudgetItems: body.idBudgetItems,
          idEmployees: body.idEmployees,
          ...(typeof body.isReserve === "boolean"
            ? { isReserve: body.isReserve }
            : {}),
          ...(typeof body.notes === "string" ? { notes: body.notes } : {}),
        },
        toContext(auth, req),
      );
      res.status(201).json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}

export function updateEventRosterEntryController() {
  const service = new UpdateEventRosterEntryService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await service.execute(
        auth.userId,
        {
          idEventRosterEntries: req.params.entryId,
          ...pickUpdateInput(req.body),
        },
        toContext(auth, req),
      );
      res.json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}

export function removeEventRosterEntryController() {
  const service = new RemoveEventRosterEntryService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await service.execute(
        auth.userId,
        req.params.entryId,
        toContext(auth, req),
      );
      res.json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}

export function applyEventRosterController() {
  const service = new ApplyEventRosterService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await service.execute(
        auth.userId,
        req.params.id,
        toContext(auth, req),
      );
      res.json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}

/** Only the accepted fields; the backend validates each address. */
function pickEmailInput(idEvents, body = {}) {
  return {
    idEvents,
    includeEmployees: body.includeEmployees !== false,
    extraEmails: Array.isArray(body.extraEmails)
      ? body.extraEmails
          .filter((email) => typeof email === "string")
          .slice(0, 10)
      : [],
  };
}

export function sendEventRosterEmailController() {
  const service = new SendEventRosterEmailService();

  return async (req, res) => {
    try {
      const auth = getAuthContext(req);
      const data = await service.execute(
        auth.userId,
        pickEmailInput(req.params.id, req.body),
        toContext(auth, req),
      );
      res.json(data);
    } catch (error) {
      sendError(res, error);
    }
  };
}
