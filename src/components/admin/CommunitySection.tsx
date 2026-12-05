"use client";

import type {
  AdminContactRecord,
  AdminGuestbookRecord,
  AdminShareRecord,
} from "@/lib/admin-snapshot";

interface CommunitySectionProps {
  guestbook: AdminGuestbookRecord[];
  contacts: AdminContactRecord[];
  shares: AdminShareRecord[];
  searchQuery: string;
  onGuestbookChange: (list: AdminGuestbookRecord[]) => void;
  onContactsChange: (list: AdminContactRecord[]) => void;
  onToast: (msg: string) => void;
}

export function CommunitySection({
  guestbook,
  contacts,
  shares,
  searchQuery,
  onGuestbookChange,
  onContactsChange,
  onToast,
}: CommunitySectionProps) {
  const q = searchQuery.trim().toLowerCase();

  const filteredGuestbook = guestbook.filter(
    (g) =>
      !q ||
      g.name.toLowerCase().includes(q) ||
      g.comment.toLowerCase().includes(q) ||
      g.email.toLowerCase().includes(q)
  );

  const filteredContacts = contacts.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
  );

  async function deleteGuestbook(id: number) {
    const res = await fetch(`/api/admin/guestbook?id=${id}`, { method: "DELETE" });
    const data = (await res.json()) as { entries?: AdminGuestbookRecord[] };
    if (res.ok && data.entries) {
      onGuestbookChange(data.entries);
      onToast("Removed guestbook entry");
    }
  }

  async function updateContactStatus(id: number, status: string) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = (await res.json()) as { contacts?: AdminContactRecord[] };
    if (res.ok && data.contacts) {
      onContactsChange(data.contacts);
      onToast(`Message marked ${status}`);
    }
  }

  return (
    <section className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">Guestbook &amp; Inbox</h1>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Public Guestbook Moderation */}
        <div className="yn-panel overflow-hidden">
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: "var(--yn-border)" }}
          >
            <h2 className="text-sm font-semibold">Public Guestbook (/guestbook)</h2>
            <span className="text-xs" style={{ color: "var(--yn-text-3)" }}>
              {filteredGuestbook.length} entries
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--yn-border)" }}>
            {filteredGuestbook.map((g) => (
              <div key={g.id} className="space-y-1.5 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">
                    {g.name}{" "}
                    <span style={{ color: "var(--yn-text-3)" }}>
                      • {new Date(g.createdAt).toLocaleDateString()}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void deleteGuestbook(g.id)}
                    className="rounded px-2 py-0.5 font-medium"
                    style={{ background: "var(--yn-bad-bg)", color: "var(--yn-bad-text)" }}
                  >
                    Delete
                  </button>
                </div>
                <p style={{ color: "var(--yn-text-2)" }}>{g.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Messages & Share Activity */}
        <div className="space-y-5">
          <div className="yn-panel overflow-hidden">
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: "var(--yn-border)" }}
            >
              <h2 className="text-sm font-semibold">Contact Messages (/contact)</h2>
              <span className="text-xs" style={{ color: "var(--yn-text-3)" }}>
                {filteredContacts.length} messages
              </span>
            </div>

            <div className="divide-y" style={{ borderColor: "var(--yn-border)" }}>
              {filteredContacts.length === 0 ? (
                <div className="p-6 text-center text-xs" style={{ color: "var(--yn-text-2)" }}>
                  No contact messages yet.
                </div>
              ) : (
                filteredContacts.map((m) => (
                  <div key={m.id} className="space-y-1.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">
                        {m.name} ({m.email})
                      </span>
                      <select
                        value={m.status}
                        onChange={(e) => void updateContactStatus(m.id, e.target.value)}
                        className="yn-field px-2 py-0.5 text-xs"
                      >
                        <option value="unread">unread</option>
                        <option value="read">read</option>
                        <option value="resolved">resolved</option>
                      </select>
                    </div>
                    <p style={{ color: "var(--yn-text-2)" }}>{m.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="yn-panel overflow-hidden">
            <div
              className="border-b px-4 py-3"
              style={{ borderColor: "var(--yn-border)" }}
            >
              <h2 className="text-sm font-semibold">Article Share Logs</h2>
            </div>
            <div className="divide-y text-xs" style={{ borderColor: "var(--yn-border)" }}>
              {shares.length === 0 ? (
                <div className="p-6 text-center" style={{ color: "var(--yn-text-2)" }}>
                  No shares logged yet.
                </div>
              ) : (
                shares.slice(0, 10).map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <span>
                      <strong>sno={s.articleSno}</strong> • {s.senderName} → {s.recipientEmail}
                    </span>
                    <span style={{ color: "var(--yn-text-3)" }}>
                      {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
