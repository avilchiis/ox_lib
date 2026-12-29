import { useEffect, useState } from "react";

export const usePresence = (open: boolean, exitMs: number, onExited?: () => void) => {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const timer = window.setTimeout(() => {
      setMounted(false);
      onExited?.();
    }, exitMs);
    return () => clearTimeout(timer);
  }, [open]);
  return open || mounted;
};
