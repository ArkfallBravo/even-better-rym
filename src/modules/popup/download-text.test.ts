// ----------------------------------------------------------------------- //
//
// MODULE  : download-text.test.ts
//
// PURPOSE : Tests for saving popup text as a downloaded file
//
// CREATED : 11/29/2026
//
// @vitest-environment jsdom
//
// ----------------------------------------------------------------------- //

import { afterEach, beforeEach, expect, test, vi } from "vitest";

type Polyfill = { downloads?: { download: ReturnType<typeof vi.fn> } };

const { polyfill } = vi.hoisted(() => {
	const polyfill: Polyfill = {};
	return { polyfill };
});
vi.mock("webextension-polyfill", () => ({ default: polyfill }));

import { downloadText } from "./download-text";

const expectedUrl = `data:text/plain;charset=utf-8,${encodeURIComponent("a ć\n")}`;

beforeEach(() => {
	delete polyfill.downloads;
});

afterEach(() => {
	vi.restoreAllMocks();
});

test("uses the downloads API when the browser has one", async () => {
	const download = vi.fn().mockResolvedValue(1);
	polyfill.downloads = { download };
	const click = vi.spyOn(HTMLAnchorElement.prototype, "click");
	await downloadText("a ć\n", "logs.txt");
	expect(download).toHaveBeenCalledExactlyOnceWith({
		url: expectedUrl,
		filename: "logs.txt",
	});
	expect(click).not.toHaveBeenCalled();
});

test("clicks a download link when the browser has no downloads API", async () => {
	const clicked: { href: string; download: string; attached: boolean }[] = [];
	vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
		this: HTMLAnchorElement,
	) {
		clicked.push({
			href: this.href,
			download: this.download,
			attached: this.isConnected,
		});
	});
	await downloadText("a ć\n", "logs.txt");
	expect(clicked).toEqual([
		{ href: expectedUrl, download: "logs.txt", attached: true },
	]);
	expect(document.querySelector("a")).toBeNull();
});
