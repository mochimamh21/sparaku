"use server";

import { refresh } from "next/cache";
import { markNotificationsRead } from "@/lib/data";

export async function markAllNotificationsReadAction(): Promise<void> {
  await markNotificationsRead();
  refresh();
}
