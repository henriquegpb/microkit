export const componentCode = `"use client";

import "./styles.css";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

const ARRIVAL_MS = 3000;

const format = (count = 0) => (count > 99 ? "99+" : String(count));

export function NotificationBadgeBell() {
  // \`shown\` is what the badge reads, kept while it shrinks away; \`from\` is the number rolling out.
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
      aria-label={unread ? \`Notifications, \${inbox.count} unread\` : "Notifications, none unread"}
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

/* styles.css */
.badge-bell,
.badge-bell * {
  box-sizing: border-box;
}

.badge-bell {
  appearance: none;
  position: relative;
  display: inline-grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  padding: 0;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform .25s cubic-bezier(.16, 1, .3, 1),
    background-color .2s ease;
}

.badge-bell:hover {
  background: light-dark(#f0f2f5, #1b1e23);
}

.badge-bell:active {
  transform: scale(.94);
}

.badge-bell:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 4px;
}

.badge-bell__icon {
  display: grid;
  transform-origin: 50% 3px;
}

.badge-bell__icon[data-ring="true"] {
  animation: badge-bell-ring .9s cubic-bezier(.36, .07, .19, .97);
}

.badge-bell__badge {
  position: absolute;
  top: 7px;
  left: 29px;
  display: grid;
  width: max-content;
  min-width: 20px;
  height: 20px;
  border-radius: 999px;
  background: #f97316;
  box-shadow: 0 0 0 2px light-dark(#ffffff, #121418);
  padding: 0 6px;
  color: #ffffff;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 20px;
  opacity: 0;
  transform: scale(0);
  transition:
    transform .25s cubic-bezier(.4, 0, 1, 1),
    opacity .2s ease;
}

.badge-bell__badge[data-visible="true"] {
  opacity: 1;
  transform: scale(1);
  transition:
    transform .45s cubic-bezier(.34, 1.56, .64, 1),
    opacity .15s ease;
}

.badge-bell__digits {
  display: grid;
  height: 20px;
  overflow: hidden;
}

.badge-bell__digit {
  grid-area: 1 / 1;
  text-align: center;
}

.badge-bell__digit[data-roll="true"] {
  animation: badge-bell-roll-in .4s cubic-bezier(.16, 1, .3, 1);
}

.badge-bell__digit--out {
  animation: badge-bell-roll-out .4s cubic-bezier(.16, 1, .3, 1) forwards;
}

@keyframes badge-bell-ring {
  0%,
  100% {
    transform: rotate(0);
  }
  15% {
    transform: rotate(14deg);
  }
  30% {
    transform: rotate(-12deg);
  }
  45% {
    transform: rotate(9deg);
  }
  60% {
    transform: rotate(-6deg);
  }
  75% {
    transform: rotate(3deg);
  }
}

@keyframes badge-bell-roll-in {
  from {
    transform: translateY(100%);
  }
}

@keyframes badge-bell-roll-out {
  to {
    transform: translateY(-100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .badge-bell {
    transition: background-color .2s ease;
  }

  .badge-bell:active {
    transform: none;
  }

  .badge-bell__icon[data-ring="true"],
  .badge-bell__digit[data-roll="true"] {
    animation: none;
  }

  .badge-bell__digit--out {
    display: none;
  }

  .badge-bell__badge,
  .badge-bell__badge[data-visible="true"] {
    transform: none;
    transition: opacity .2s ease;
  }
}`;

export const tailwindCode = `"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

const ARRIVAL_MS = 3000;

const format = (count = 0) => (count > 99 ? "99+" : String(count));

const keyframes = \`
@keyframes badge-bell-ring {
  0%, 100% { transform: rotate(0); }
  15% { transform: rotate(14deg); }
  30% { transform: rotate(-12deg); }
  45% { transform: rotate(9deg); }
  60% { transform: rotate(-6deg); }
  75% { transform: rotate(3deg); }
}
@keyframes badge-bell-roll-in {
  from { transform: translateY(100%); }
}
@keyframes badge-bell-roll-out {
  to { transform: translateY(-100%); }
}\`;

export function NotificationBadgeBell() {
  // \`shown\` is what the badge reads, kept while it shrinks away; \`from\` is the number rolling out.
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
    <>
      <style>{keyframes}</style>
      <button
        type="button"
        className="relative inline-grid size-[52px] cursor-pointer touch-manipulation appearance-none place-items-center rounded-full border-0 bg-[light-dark(#ffffff,#121418)] p-0 text-[light-dark(#14181e,#f2f4f6)] [font-family:inherit] [-webkit-tap-highlight-color:transparent] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))] [transition:transform_.25s_cubic-bezier(.16,1,.3,1),background-color_.2s_ease] hover:bg-[light-dark(#f0f2f5,#1b1e23)] active:[transform:scale(.94)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316] motion-reduce:[transition:background-color_.2s_ease] motion-reduce:active:[transform:none]"
        aria-label={unread ? \`Notifications, \${inbox.count} unread\` : "Notifications, none unread"}
        onClick={() => setInbox((current) => ({ ...current, count: 0, from: -1 }))}
      >
        <span
          key={inbox.tick}
          className="grid origin-[50%_3px] data-[ring=true]:[animation:badge-bell-ring_.9s_cubic-bezier(.36,.07,.19,.97)] motion-reduce:data-[ring=true]:[animation:none]"
          data-ring={inbox.tick > 0}
          aria-hidden="true"
        >
          <Bell size={22} strokeWidth={2} />
        </span>
        <span
          className="absolute top-[7px] left-[29px] grid h-[20px] w-max min-w-[20px] rounded-full bg-[#f97316] px-[6px] text-[11px] leading-[20px] font-semibold text-white tabular-nums opacity-0 [box-shadow:0_0_0_2px_light-dark(#ffffff,#121418)] [transform:scale(0)] [transition:transform_.25s_cubic-bezier(.4,0,1,1),opacity_.2s_ease] data-[visible=true]:opacity-100 data-[visible=true]:[transform:scale(1)] data-[visible=true]:[transition:transform_.45s_cubic-bezier(.34,1.56,.64,1),opacity_.15s_ease] motion-reduce:[transform:none] motion-reduce:[transition:opacity_.2s_ease] motion-reduce:data-[visible=true]:[transform:none] motion-reduce:data-[visible=true]:[transition:opacity_.2s_ease]"
          data-visible={unread}
          aria-hidden="true"
        >
          <span key={inbox.tick} className="grid h-[20px] overflow-hidden">
            {rolling && (
              <span className="text-center [grid-area:1/1] [animation:badge-bell-roll-out_.4s_cubic-bezier(.16,1,.3,1)_forwards] motion-reduce:hidden">
                {format(inbox.from)}
              </span>
            )}
            <span
              className="text-center [grid-area:1/1] data-[roll=true]:[animation:badge-bell-roll-in_.4s_cubic-bezier(.16,1,.3,1)] motion-reduce:data-[roll=true]:[animation:none]"
              data-roll={rolling}
            >
              {format(inbox.shown)}
            </span>
          </span>
        </span>
      </button>
    </>
  );
}`;
