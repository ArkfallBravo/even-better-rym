// ----------------------------------------------------------------------- //
//
// MODULE  : http-error.test.ts
//
// PURPOSE : Tests for reading a Retry-After header
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { expect, test } from "vitest";

import { parseRetryAfterMs } from "./http-error";

const now = Date.parse("2026-12-08T19:00:00Z");

test("reads a Retry-After in seconds", () => {
	expect(parseRetryAfterMs("1", now)).toBe(1000);
	expect(parseRetryAfterMs(" 2.5 ", now)).toBe(2500);
});

test("reads a Retry-After date as the time left until it", () => {
	expect(parseRetryAfterMs("Tue, 08 Dec 2026 19:00:04 GMT", now)).toBe(4000);
	expect(parseRetryAfterMs("Tue, 08 Dec 2026 18:59:00 GMT", now)).toBe(0);
});

test("returns nothing for a missing or unreadable Retry-After", () => {
	expect(parseRetryAfterMs(undefined, now)).toBeUndefined();
	expect(parseRetryAfterMs("", now)).toBeUndefined();
	expect(parseRetryAfterMs("soon", now)).toBeUndefined();
});
