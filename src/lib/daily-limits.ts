import { createHash } from "node:crypto";
import { callPipeline } from "./rate-limit.ts";

/**
 * Daily limits that keep robots from using up the email quota. They count per
 * UTC day, like the email provider does.
 */
const MARKED_ENQUIRIES_PER_DAY = 30;
const AUTO_REPLIES_PER_ADDRESS_PER_DAY = 3;
/** Per server while the shared store fails: none of them knows what the others let through. */
const STAND_IN_LIMIT = 5;
const ONE_DAY_SECONDS = 86_400;

/**
 * Stand-in for the shared store when it is missing or down: each server then
 * counts for itself. It hangs on globalThis because every API route can get
 * its own copy of this module.
 */
const holder = globalThis as typeof globalThis & {
  __dailyCounts?: { day: string; counts: Map<string, number> };
};

function countOnThisServer(day: string, key: string): number {
  // Only a later day starts again: around midnight calls of both days overlap.
  if (!holder.__dailyCounts || day > holder.__dailyCounts.day) holder.__dailyCounts = { day, counts: new Map() };
  const { counts } = holder.__dailyCounts;
  const count = (counts.get(key) ?? 0) + 1;
  counts.set(key, count);
  return count;
}

/** Add one to today's counter and say whether it is still within the limit. */
async function withinDailyLimit(name: string, limit: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const key = `${name}:${day}`;
  let serverLimit = limit;
  try {
    // NX: a later use on the same day does not prolong the storage.
    const rows = await callPipeline([["INCR", key], ["EXPIRE", key, ONE_DAY_SECONDS, "NX"]]);
    const count = Number(rows?.[0]?.result);
    if (Number.isFinite(count)) return count <= limit;
  } catch (error) {
    serverLimit = Math.min(limit, STAND_IN_LIMIT);
    console.error("[daily-limits] store unavailable, counting on this server:", error instanceof Error ? error.message : error);
  }
  return countOnThisServer(day, key) <= serverLimit;
}

/** Enquiries delivered with a "possible spam" mark, all forms together. */
export function allowMarkedEnquiry(): Promise<boolean> {
  return withinDailyLimit("marked-enquiries", MARKED_ENQUIRIES_PER_DAY);
}

/** Automatic replies to one address. Only a hash of the address is stored, for a day at most. */
export function allowAutoReply(email: string): Promise<boolean> {
  const address = createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  return withinDailyLimit(`auto-replies:${address}`, AUTO_REPLIES_PER_ADDRESS_PER_DAY);
}
