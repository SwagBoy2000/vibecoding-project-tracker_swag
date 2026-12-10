/**
 * M12 secret-sauce: recommended playlists for the header player.
 * Edit this list to change the buttons. The first entry is the default.
 * Paste the normal Spotify share link: the ID is pulled out automatically.
 */
export const RECOMMENDED_PLAYLISTS = [
  {
    name: 'Alternative HipHop',
    link: 'https://open.spotify.com/playlist/37i9dQZF1DWTggY0yqBxES?si=74636708826348ac',
  },
  {
    name: 'My New Favourites',
    link: 'https://open.spotify.com/playlist/0wXAyiNdxJ5ObyuJrGBbic?si=d33dd6c1ad9f4794',
  },
  {
    name: 'Old but Gold',
    link: 'https://open.spotify.com/playlist/7JclnyE17A1WCRQJgOFbWD?si=ebdbe05d4b904897',
  },
  {
    name: 'Groovy HipHop',
    link: 'https://open.spotify.com/playlist/7CTPs6fB4BsRRgmUXqcE1l?si=cfed2b4a3869401f',
  },
];

/** Turn a Spotify link or URI into { kind, id }, or null if it isn't one. */
export function parseSpotifyLink(input) {
  const text = (input ?? '').trim();
  const url = text.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]{10,})/i,
  );
  if (url) return { kind: url[1].toLowerCase(), id: url[2] };
  const uri = text.match(/^spotify:(playlist|album|track|artist|show|episode):([A-Za-z0-9]{10,})$/i);
  if (uri) return { kind: uri[1].toLowerCase(), id: uri[2] };
  return null;
}

/** The recommended list with each link parsed: [{ name, kind, id }]. Bad links are skipped. */
export const PRESETS = RECOMMENDED_PLAYLISTS.map((p) => ({ name: p.name, ...parseSpotifyLink(p.link) })).filter(
  (p) => p.id,
);

export const DEFAULT_SOURCE = { kind: PRESETS[0].kind, id: PRESETS[0].id };
