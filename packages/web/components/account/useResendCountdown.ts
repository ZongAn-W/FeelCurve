"use client";

import { useEffect, useState } from "react";

export function useResendCountdown() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => {
      setSeconds((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  return {
    seconds,
    start: () => setSeconds(60),
  };
}
