import type { CSSProperties } from "react";
import type { ProjectStatus } from "@prisma/client";
import { PROJECT_STATUS_COLORS } from "./portal-utils";

// The portal's MAINTENANCE/PAUSED colors (#60A5FA, #9CA3AF) are tuned for the
// portal's dark sidebar and fail WCAG AA (~2.5:1) as text on the admin's white
// cards. Darkened here for admin only — lib/portal-utils.ts stays unchanged
// since the portal usage (dark background) is unaffected.
export const ADMIN_PROJECT_STATUS_COLORS: Record<ProjectStatus, CSSProperties> = {
  ...PROJECT_STATUS_COLORS,
  MAINTENANCE: { background: "rgba(37,99,235,0.12)", color: "#2563EB" },
  PAUSED: { background: "rgba(75,85,99,0.12)", color: "#4B5563" },
};
