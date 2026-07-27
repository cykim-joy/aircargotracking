"use client";

/**
 * useSession — 8-hour auto-logout hook
 *
 * On first call it stamps the current timestamp in sessionStorage.
 * A 60-second interval checks whether 8 hours have elapsed;
 * if so, it sets `expired = true` and clears the stamp.
 *
 * The caller renders an overlay when `expired` is true and calls
 * `reset()` to start a fresh 8-hour window.
 *
 * Why sessionStorage?
 *   - Cleared automatically when the browser tab closes.
 *   - Never persisted to disk (unlike localStorage).
 *   - Does not touch the server or any auth system.
 */

import { useState, useEffect, useCallback } from "react";

const SESSION_KEY = "bl_tracker_session_start";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours
const CHECK_INTERVAL_MS   = 60 * 1000;            // check every 60 s

function stampNow() {
  sessionStorage.setItem(SESSION_KEY, Date.now().toString());
}

function isExpired(): boolean {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return false;                          // no stamp yet → not started
  return Date.now() - parseInt(raw, 10) > SESSION_DURATION_MS;
}

export function useSession() {
  const [expired, setExpired] = useState(false);

  // Stamp on first mount
  useEffect(() => {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      stampNow();
    }
  }, []);

  // Poll for expiry
  useEffect(() => {
    const id = setInterval(() => {
      if (isExpired()) {
        sessionStorage.removeItem(SESSION_KEY);
        setExpired(true);
      }
    }, CHECK_INTERVAL_MS);

    return () => clearInterval(id);
  }, []);

  // Let the user start a fresh session
  const reset = useCallback(() => {
    stampNow();
    setExpired(false);
  }, []);

  return { expired, reset };
}
