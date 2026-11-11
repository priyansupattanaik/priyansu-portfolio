"use client";

import { useEffect } from "react";
import { enhanceBadge } from "./enhanceBadge";

export function BadgeEnhancer() {
  useEffect(() => enhanceBadge(), []);
  return null;
}
