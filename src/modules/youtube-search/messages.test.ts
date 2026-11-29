// ----------------------------------------------------------------------- //
//
// MODULE  : messages.test.ts
//
// PURPOSE : Tests for the hidden YouTube frame's task address and reply
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import { describe, expect, test } from "vitest";

import { getFrameTaskUrl, isFrameReply, parseFrameTask } from "./messages";

describe("frame task address", () => {
	test("carries the id and query through the hash unchanged", () => {
		const task = { id: "abc", query: "7Б Рок жив! A&B #1 100%" };
		const { hash } = new URL(getFrameTaskUrl(task));
		expect(parseFrameTask(hash)).toEqual(task);
	});

	test("points at a youtube.com page", () => {
		const url = new URL(getFrameTaskUrl({ id: "abc", query: "q" }));
		expect(url.origin).toBe("https://www.youtube.com");
	});

	test("ignores a hash without a task", () => {
		expect(parseFrameTask("")).toBeUndefined();
		expect(parseFrameTask("#ebr-query=q")).toBeUndefined();
		expect(parseFrameTask("#something-else")).toBeUndefined();
	});
});

describe("isFrameReply", () => {
	const reply = { type: "ebr-youtube-result", id: "abc", html: "<html>" };

	test("accepts the reply to this task", () => {
		expect(isFrameReply(reply, "abc")).toBe(true);
		expect(
			isFrameReply(
				{ type: "ebr-youtube-result", id: "abc", error: "x" },
				"abc",
			),
		).toBe(true);
	});

	test("rejects another task's reply", () => {
		expect(isFrameReply(reply, "other")).toBe(false);
	});

	test("rejects other messages and malformed replies", () => {
		expect(isFrameReply({ ...reply, type: "ebr-spotify-result" }, "abc")).toBe(
			false,
		);
		expect(isFrameReply({ ...reply, html: 5 }, "abc")).toBe(false);
		expect(isFrameReply(null, "abc")).toBe(false);
	});
});
