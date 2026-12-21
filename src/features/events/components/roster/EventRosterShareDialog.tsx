import { useMemo, useState } from "react";
import { Copy, Mail, MessageCircle, Plus, Send, X } from "lucide-react";
import Button from "@/components/atoms/Button";
import Checkbox from "@/components/atoms/Checkbox";
import Input from "@/components/atoms/Input";
import { Modal } from "@/design-system";
import type {
  EventRosterEntry,
  SendEventRosterEmailPayload,
  SendEventRosterEmailResult,
} from "@/api/events/schema";
import { useToast } from "@/shared/toast/useToast";
import { eventUiCopy } from "../../model/messages";
import type { EventRosterLine } from "../../model/roster";
import {
  MAX_EXTRA_EMAILS,
  addExtraEmail,
  buildPersonalShareText,
  buildRosterShareText,
  rosterShareContacts,
  toWhatsAppUrl,
} from "../../model/roster-share";

const copy = eventUiCopy.detail.roster.share;

type ShareEvent = Parameters<typeof buildRosterShareText>[0];

interface EventRosterShareDialogProps {
  open: boolean;
  onClose: () => void;
  event: ShareEvent;
  lines: EventRosterLine[];
  entries: EventRosterEntry[];
  sendingEmail: boolean;
  onSendEmail: (
    payload: SendEventRosterEmailPayload,
  ) => Promise<SendEventRosterEmailResult | null>;
}

function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function describeEmailResult(result: SendEventRosterEmailResult): string {
  const parts = [
    result.sentCount === 1
      ? copy.emailSentOne
      : copy.emailSentMany.replace("{count}", String(result.sentCount)),
  ];
  if (result.failedEmails.length) {
    parts.push(
      copy.emailNotDelivered.replace(
        "{emails}",
        result.failedEmails.join(", "),
      ),
    );
  }
  if (result.employeesWithoutEmail.length) {
    parts.push(
      copy.withoutEmail.replace(
        "{names}",
        result.employeesWithoutEmail.join(", "),
      ),
    );
  }
  return parts.join(" · ");
}

// Sends the pre-event list out: WhatsApp (a ready text for a group, or one
// chat per person) and e-mail (listed people plus other addresses).
export default function EventRosterShareDialog({
  open,
  onClose,
  event,
  lines,
  entries,
  sendingEmail,
  onSendEmail,
}: EventRosterShareDialogProps) {
  const { showSuccess, showError } = useToast();
  const [includeEmployees, setIncludeEmployees] = useState(true);
  const [extraEmails, setExtraEmails] = useState<string[]>([]);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailError, setEmailError] = useState<string>();

  const text = useMemo(
    () => buildRosterShareText(event, lines, entries),
    [event, lines, entries],
  );
  const contacts = useMemo(
    () => rosterShareContacts(event, lines, entries),
    [event, lines, entries],
  );
  const withEmail = contacts.filter((contact) => contact.email).length;
  const withoutEmail = contacts
    .filter((contact) => !contact.email)
    .map((contact) => contact.name);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      showSuccess(copy.copied);
    } catch {
      showError(copy.copyFailed, copy.copyFailed);
    }
  }

  function handleAddEmail() {
    const result = addExtraEmail(extraEmails, emailDraft);
    if ("error" in result) {
      setEmailError(
        {
          invalid: copy.invalidEmail,
          duplicate: copy.duplicateEmail,
          limit: copy.tooManyEmails.replace("{max}", String(MAX_EXTRA_EMAILS)),
        }[result.error],
      );
      return;
    }
    setExtraEmails(result.emails);
    setEmailDraft("");
    setEmailError(undefined);
  }

  async function handleSendEmail() {
    // An address typed but not added yet goes along too.
    let emails = extraEmails;
    if (emailDraft.trim()) {
      const added = addExtraEmail(extraEmails, emailDraft);
      if ("error" in added && added.error !== "duplicate") {
        handleAddEmail();
        return;
      }
      if ("emails" in added) {
        emails = added.emails;
        setExtraEmails(emails);
        setEmailDraft("");
      }
    }
    if (!emails.length && !(includeEmployees && withEmail > 0)) {
      setEmailError(copy.noRecipients);
      return;
    }
    setEmailError(undefined);

    const result = await onSendEmail({ includeEmployees, extraEmails: emails });
    if (result) {
      showSuccess(copy.emailSent, describeEmailResult(result));
      setExtraEmails([]);
      onClose();
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={copy.title}
      size="lg"
      busy={sendingEmail}
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={sendingEmail}
        >
          {copy.close}
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
            <MessageCircle aria-hidden size={16} className="text-brand-ink" />
            {copy.whatsappTitle}
          </h3>
          <p className="text-sm text-muted">{copy.whatsappHint}</p>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-surface-muted p-3 font-sans text-xs text-fg">
            {text}
          </pre>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              onClick={() => openExternal(toWhatsAppUrl(text))}
            >
              <MessageCircle aria-hidden size={16} />
              {copy.openWhatsapp}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleCopy()}
            >
              <Copy aria-hidden size={16} />
              {copy.copy}
            </Button>
          </div>
          {contacts.length ? (
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {contacts.map((contact) => (
                <li
                  key={contact.idEmployees}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">
                      {contact.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {contact.roles.join(" · ")}
                    </p>
                  </div>
                  {contact.phone ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      aria-label={copy.sendTo.replace("{name}", contact.name)}
                      onClick={() =>
                        openExternal(
                          toWhatsAppUrl(
                            buildPersonalShareText(contact, text),
                            contact.phone,
                          ),
                        )
                      }
                    >
                      <Send aria-hidden size={14} />
                      WhatsApp
                    </Button>
                  ) : (
                    <span className="shrink-0 text-xs text-muted">
                      {copy.noPhone}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className="flex flex-col gap-3 border-t border-border pt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
            <Mail aria-hidden size={16} className="text-brand-ink" />
            {copy.emailTitle}
          </h3>
          <Checkbox
            label={copy.includeEmployees.replace("{count}", String(withEmail))}
            checked={includeEmployees}
            onChange={(e) => setIncludeEmployees(e.target.checked)}
            disabled={sendingEmail}
          />
          {includeEmployees && withoutEmail.length ? (
            <p className="text-xs text-muted">
              {copy.withoutEmail.replace("{names}", withoutEmail.join(", "))}
            </p>
          ) : null}
          <div className="flex items-end gap-2">
            <Input
              type="email"
              inputMode="email"
              autoComplete="email"
              label={copy.extraEmails}
              placeholder={copy.extraEmailsPlaceholder}
              value={emailDraft}
              onChange={(e) => {
                setEmailDraft(e.target.value);
                setEmailError(undefined);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddEmail();
                }
              }}
              disabled={sendingEmail || extraEmails.length >= MAX_EXTRA_EMAILS}
              error={emailError}
              wrapperClassName="min-w-0 flex-1"
            />
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              aria-label={copy.addEmail}
              title={copy.addEmail}
              onClick={handleAddEmail}
              disabled={
                sendingEmail ||
                !emailDraft.trim() ||
                extraEmails.length >= MAX_EXTRA_EMAILS
              }
            >
              <Plus aria-hidden size={16} />
              <span className="hidden sm:inline">{copy.addEmail}</span>
            </Button>
          </div>
          {extraEmails.length ? (
            <ul className="flex flex-wrap gap-2">
              {extraEmails.map((email) => (
                <li
                  key={email}
                  className="flex max-w-full items-center gap-1 rounded-full border border-border bg-surface-muted py-1 pl-3 pr-1 text-xs text-fg"
                >
                  <span className="truncate">{email}</span>
                  <button
                    type="button"
                    className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-danger"
                    aria-label={copy.removeEmail.replace("{email}", email)}
                    onClick={() =>
                      setExtraEmails((current) =>
                        current.filter((item) => item !== email),
                      )
                    }
                    disabled={sendingEmail}
                  >
                    <X aria-hidden size={14} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-xs text-muted">
            {copy.extraEmailsHint
              .replace("{count}", String(extraEmails.length))
              .replace("{max}", String(MAX_EXTRA_EMAILS))}
          </p>
          <Button
            type="button"
            onClick={() => void handleSendEmail()}
            disabled={sendingEmail}
          >
            <Mail aria-hidden size={16} />
            {sendingEmail ? copy.sending : copy.sendEmail}
          </Button>
        </section>
      </div>
    </Modal>
  );
}
