// ----------------------------------------------------------------------- //
//
// MODULE  : autofind-cases.ts
//
// PURPOSE : The saved releases that the autofind checks run against
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import type { ReleaseType, ServiceId } from "~/shared/services/types";

// null means the release isn't on that service, so any link is wrong. A
// service missing from `expected` hasn't been checked by hand yet.
export type ExpectedLink = string | null;

export type AutofindCase = {
	artist: string;
	artistAlias?: string;
	title: string;
	titleAlias?: string;
	releaseType: ReleaseType;
	expected: Partial<Record<ServiceId, ExpectedLink>>;
};

// Artist and title as RYM shows them. Release types are best guesses until
// each case's RYM page is checked.
export const AUTOFIND_CASES: AutofindCase[] = [
	{
		artist: "Violent Magic Orchestra",
		title: "Death Rave",
		releaseType: "album",
		expected: {
			bandcamp: "https://violentmagicorchestra.bandcamp.com/album/death-rave",
		},
	},
	{
		artist: "Various Artists",
		title: "The World of Monnom Black",
		releaseType: "compilation",
		expected: {
			applemusic:
				"https://music.apple.com/ca/album/the-world-of-monnom-black/1445493902",
			bandcamp:
				"https://monnomblack.bandcamp.com/album/the-world-of-monnom-black",
			qobuz: "https://open.qobuz.com/album/p5kye3lyfkv3b",
			soundcloud:
				"https://soundcloud.com/monnom-black/sets/the-world-of-monnom-black",
			spotify: "https://open.spotify.com/album/5Y7uhVhOPytsv5WxwzzUah",
		},
	},
	{
		artist: "[KRTM]",
		title: "Pass Down EP",
		releaseType: "ep",
		expected: {},
	},
	{
		artist: "Oliver Cheatham",
		title: "Saturday Night",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "Loose Ends",
		title: "So Where Are You?",
		releaseType: "album",
		expected: {},
	},
	{
		// Title and type unconfirmed: the tests only use made-up variants.
		artist: "King Dude & Chelsea Wolfe",
		title: "Sing More Songs Together...",
		releaseType: "single",
		expected: {
			bandcamp:
				"https://kingdude.bandcamp.com/album/king-dude-chelsea-wolfe-sing-more-songs-together",
		},
	},
	{
		artist: "Various Artists",
		title: "The Music of Grand Theft Auto V, Vol. 1: Original Music",
		releaseType: "compilation",
		expected: {},
	},
	{
		artist: "Various Artists",
		title: "Heart of Gold: The Songs of Neil Young, Vol. 3 - Into the Black",
		releaseType: "compilation",
		expected: {},
	},
	{
		artist: "Various Artists",
		title: "Grand Theft Auto: Vice City - Music from Radio Espantoso",
		releaseType: "compilation",
		expected: {},
	},
	{
		artist: "7Б",
		title: "Рок жив!",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "7Б",
		title: "Солнцу решать",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "АукцЫон",
		title: "Сокровище",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "Oxxxymiron",
		title: "Вечный жид",
		releaseType: "album",
		expected: {},
	},
	{
		// Unconfirmed which name RYM shows as the artist and which as the alias.
		artist: "Ryuichi Sakamoto",
		artistAlias: "坂本龍一",
		title: "音楽図鑑",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "Svartidauði",
		title: "Flesh Cathedral",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "NØ MAN",
		title: "Between the Sword and the Neck",
		releaseType: "album",
		expected: {
			bandcamp:
				"https://nomanband.bandcamp.com/album/between-the-sword-and-the-neck-2",
		},
	},
	{
		artist: "NØ MAN",
		title: "Café / Déjà Vu",
		releaseType: "single",
		expected: {},
	},
	{
		artist: "!!!",
		title: "!!!",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "The Broken Family Band",
		title: "Balls",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "Avith Ortega",
		title: "The Dog and the Fountain",
		releaseType: "album",
		expected: {
			bandcamp:
				"https://avithortega.bandcamp.com/album/the-dog-and-the-fountain-original-soundtrack",
		},
	},
	{
		artist: "Sarah Davachi",
		title: "The Will of Tongues",
		releaseType: "album",
		expected: {
			bandcamp: "https://sarahdavachi.bandcamp.com/album/the-will-of-tongues",
		},
	},
	{
		artist: "Marschak",
		title: "Marschak",
		releaseType: "album",
		expected: {},
	},
	{
		// rateyourmusic.com/release/djmix/dj-sharpnel/yonderdome-decade-10-years-of-dj-sharpnel/
		// Title punctuation unconfirmed. YouTube has several uploads, so it
		// has no single expected link.
		artist: "DJ Sharpnel",
		title: "Yonderdome Decade: 10 Years of DJ Sharpnel",
		releaseType: "dj mix",
		expected: {},
	},
	{
		// May be invented test data; drop it if the release doesn't exist.
		artist: "MJ Lenderman",
		title: "Separate Ways",
		releaseType: "album",
		expected: {},
	},
	{
		artist: "DIIV",
		title: "ZIRP!",
		releaseType: "album",
		expected: {
			bandcamp: "https://diiv.bandcamp.com/album/zirp",
		},
	},
	{
		// rateyourmusic.com/release/album/various-artists/devil-may-cry-5/
		// Title taken from the URL; RYM may show a longer one.
		artist: "Various Artists",
		title: "Devil May Cry 5",
		releaseType: "album",
		expected: {},
	},
	{
		// Artist and title from the Apple Music page; RYM's spelling unconfirmed.
		// Apple Music autofind misses every release by this artist (user, 2026-12-07).
		artist: "Vertigoaway",
		title: "Wavelength of My Energy",
		releaseType: "album",
		expected: {
			applemusic:
				"https://music.apple.com/us/album/wavelength-of-my-energy/1753710351",
		},
	},
	{
		// rateyourmusic.com/release/album/indus-bonze/土着_dotyaku-native/
		artist: "Indus Bonze",
		title: "土着:Dotyaku (Native)",
		releaseType: "album",
		expected: {
			applemusic:
				"https://music.apple.com/us/album/%E5%9C%9F%E7%9D%80-dotyaku/1644027498",
		},
	},
	{
		// rateyourmusic.com/release/album/access-to-arasaka-erode-dirk-geiger/reports-from-the-abyss/
		// Artist and title taken from the URL; RYM's exact spelling unconfirmed.
		artist: "Access to Arasaka & Erode & Dirk Geiger",
		title: "Reports From the Abyss",
		releaseType: "album",
		expected: {
			applemusic:
				"https://music.apple.com/us/album/reports-from-the-abyss/1293401442",
		},
	},
	{
		// Has a localized title on RYM. Release type unconfirmed.
		artist: "АукцЫон",
		artistAlias: "Auction",
		title: "Сокровище",
		titleAlias: "Sokrovishe",
		releaseType: "album",
		expected: {},
	},
];

// Returns the label a case is shown and keyed under.
export const getCaseLabel = ({ artist, title }: AutofindCase): string =>
	`${artist} – ${title}`;
