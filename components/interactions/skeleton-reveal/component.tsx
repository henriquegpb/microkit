"use client";

import "./styles.css";

import { useEffect, useState } from "react";

const LOAD_MS = 1400;

const STATS = [
  ["128", "Projects"],
  ["4.9k", "Followers"],
  ["312", "Following"],
];

export function SkeletonReveal() {
  const [loaded, setLoaded] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [cycle]);

  return (
    <div className="skeleton-reveal">
      <div className="skeleton-reveal__card" data-state={loaded ? "loaded" : "loading"} aria-busy={!loaded}>
        <div className="skeleton-reveal__row">
          <div className="skeleton-reveal__content skeleton-reveal__profile">
            <span className="skeleton-reveal__avatar" aria-hidden="true">
              MO
            </span>
            <span className="skeleton-reveal__lines">
              <span className="skeleton-reveal__name">Maya Okafor</span>
              <span className="skeleton-reveal__role">Product designer</span>
            </span>
          </div>
          <div className="skeleton-reveal__ghost skeleton-reveal__profile" aria-hidden="true">
            <span className="skeleton-reveal__bone skeleton-reveal__bone--avatar" />
            <span className="skeleton-reveal__lines">
              <span className="skeleton-reveal__name">
                <span className="skeleton-reveal__bone skeleton-reveal__bone--name" />
              </span>
              <span className="skeleton-reveal__role">
                <span className="skeleton-reveal__bone skeleton-reveal__bone--role" />
              </span>
            </span>
          </div>
        </div>
        <div className="skeleton-reveal__row">
          <div className="skeleton-reveal__content skeleton-reveal__stats">
            {STATS.map(([value, label]) => (
              <span key={label} className="skeleton-reveal__stat">
                <span className="skeleton-reveal__value">{value}</span>
                <span className="skeleton-reveal__caption">{label}</span>
              </span>
            ))}
          </div>
          <div className="skeleton-reveal__ghost skeleton-reveal__stats" aria-hidden="true">
            {STATS.map(([, label]) => (
              <span key={label} className="skeleton-reveal__stat">
                <span className="skeleton-reveal__value">
                  <span className="skeleton-reveal__bone skeleton-reveal__bone--value" />
                </span>
                <span className="skeleton-reveal__caption">
                  <span className="skeleton-reveal__bone skeleton-reveal__bone--caption" />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="skeleton-reveal__reload"
        data-loading={!loaded}
        onClick={() => {
          setLoaded(false);
          setCycle((count) => count + 1);
        }}
      >
        <svg
          className="skeleton-reveal__reload-icon"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
          <path d="M13.5 2.5v3h-3" />
        </svg>
        Reload
      </button>
    </div>
  );
}
