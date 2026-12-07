// ----------------------------------------------------------------------- //
//
// MODULE  : auth.ts
//
// PURPOSE : Spotify Web API client-credentials token request
//
// CREATED : 2/16/2021
//
// ----------------------------------------------------------------------- //

import { fetch } from "~/shared/utils/fetch";
import type { FetchRequest } from "~/shared/utils/messaging";

import type { TokenResponse } from "./codecs";

// Returns the client-credentials token request, throwing if the build has no Spotify credentials.
export const getTokenRequest = (): FetchRequest["data"] => {
	const clientId: unknown = import.meta.env.VITE_SPOTIFY_ID;
	const clientSecret: unknown = import.meta.env.VITE_SPOTIFY_SECRET;
	if (
		typeof clientId !== "string" ||
		!clientId.trim() ||
		typeof clientSecret !== "string" ||
		!clientSecret.trim()
	) {
		throw new Error(
			"Spotify application credentials are missing. Set VITE_SPOTIFY_ID and VITE_SPOTIFY_SECRET and rebuild the extension.",
		);
	}

	return {
		method: "POST",
		url: "https://accounts.spotify.com/api/token",
		body: "grant_type=client_credentials",
		headers: {
			Authorization: `Basic ${btoa([clientId.trim(), clientSecret.trim()].join(":"))}`,
			"Content-Type": "application/x-www-form-urlencoded",
		},
	};
};

export const requestToken = async (): Promise<TokenResponse> =>
	JSON.parse(await fetch(getTokenRequest())) as TokenResponse;
