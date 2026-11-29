// ----------------------------------------------------------------------- //
//
// MODULE  : messages.ts
//
// PURPOSE : The hidden YouTube frame's task address and its reply
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

export const YOUTUBE_ORIGIN = "https://www.youtube.com";
// A YouTube page that allows framing and loads nothing else.
const YOUTUBE_FRAME_URL = `${YOUTUBE_ORIGIN}/robots.txt`;

export type FrameTask = { id: string; query: string };
export type FrameReply = {
	type: "ebr-youtube-result";
	id: string;
	html?: string;
	error?: string;
};

// Returns the frame address that carries a search task in its hash.
export const getFrameTaskUrl = ({ id, query }: FrameTask): string =>
	`${YOUTUBE_FRAME_URL}#${new URLSearchParams({ "ebr-id": id, "ebr-query": query })}`;

// Returns the search task carried in a frame's hash, if it has one.
export function parseFrameTask(hash: string): FrameTask | undefined {
	const parameters = new URLSearchParams(hash.replace(/^#/, ""));
	const id = parameters.get("ebr-id");
	const query = parameters.get("ebr-query");
	return id && query !== null ? { id, query } : undefined;
}

// Checks whether a message is the frame's reply to the task with this id.
export const isFrameReply = (value: unknown, id: string): value is FrameReply =>
	typeof value === "object" &&
	value !== null &&
	"type" in value &&
	value.type === "ebr-youtube-result" &&
	"id" in value &&
	value.id === id &&
	(!("html" in value) || typeof value.html === "string") &&
	(!("error" in value) || typeof value.error === "string");
