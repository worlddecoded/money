"use client";

import { useSync } from "@/hooks/useSync";

export default function SyncRuntime({
  userId,
}: {
  userId: string;
}) {
  useSync(userId);
  return null;
}