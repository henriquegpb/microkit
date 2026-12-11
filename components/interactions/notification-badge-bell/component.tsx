"use client";

import "./styles.css";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

const ARRIVAL_MS = 3000;

const format = (count = 0) => (count > 99 ? "99+" : String(count));

export function NotificationBadgeBell() {
  // `shown` is what the badge reads, kept while it shrinks away; `from` is the number rolling out.
  const [inbox, setInbox] = useState({ count: 2, shown: 2, from: -1, tick: 0 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setInbox((current) => ({
        count: current.count + 1,
        shown: current.count + 1,
        from: current.count > 0 ? current.shown : -1,
        tick: current.tick + 1,
      }));
    }, ARRIVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const unread = inbox.count > 0;
  const rolling = inbox.from >= 0 && format(inbox.from) !== format(inbox.shown);

  return (
    <button
      type="button"
      className="badge-bell"
      aria-label={unread ? `Notifications, ${inbox.count} unread` : "Notifications, none unread"}
      onClick={() => setInbox((current) => ({ ...current, count: 0, from: -1 }))}
    >
      <span key={inbox.tick} className="badge-bell__icon" data-ring={inbox.tick > 0} aria-hidden="true">
        <Bell size={22} strokeWidth={2} />
      </span>
      <span className="badge-bell__badge" data-visible={unread} aria-hidden="true">
        <span key={inbox.tick} className="badge-bell__digits">
          {rolling && <span className="badge-bell__digit badge-bell__digit--out">{format(inbox.from)}</span>}
          <span className="badge-bell__digit" data-roll={rolling}>
            {format(inbox.shown)}
          </span>
        </span>
      </span>
    </button>
  );
}
