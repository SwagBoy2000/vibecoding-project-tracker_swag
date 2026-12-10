import { useEffect, useRef, useState } from 'react';
import { Disc3, Link2 } from 'lucide-react';
import { COPY } from './copy.js';
import { DEFAULT_SOURCE, PRESETS, parseSpotifyLink } from './playlists.js';

/**
 * M12 secret-sauce: "On the speakers", a Spotify embed player in the header.
 * No login, no API key, no Premium needed: it's Spotify's public embed.
 * The chosen playlist is saved in localStorage like everything else.
 *
 * Visitors who aren't logged into Spotify in this browser hear 30-second
 * previews; logged-in listeners can play full tracks (Spotify's rules).
 */

const STORAGE_KEY = 'swagtrack.playlist';
// The first default (before the recommended list existed). Visitors still on it
// move to the new default automatically; anyone who picked their own keeps it.
const OLD_DEFAULT_ID = '37i9dQZF1DX0XUsuxWHRQd';

// Spotify's iFrame API: same embed, but it tells us when music plays / pauses.
// https://developer.spotify.com/documentation/embeds/references/iframe-api
let iframeApiPromise = null;
function loadSpotifyIframeApi() {
  if (iframeApiPromise) return iframeApiPromise;
  iframeApiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => reject(new Error('spotify-iframe-api-failed'));
    document.body.appendChild(script);
    setTimeout(() => reject(new Error('spotify-iframe-api-timeout')), 10_000);
  });
  return iframeApiPromise;
}

/** Spinning record next to the cover: gold + spinning when playing, gray + still when paused. */
function RecordIndicator({ playback }) {
  const playing = playback === 'playing';
  return (
    <span
      role="img"
      aria-label={playing ? COPY.spotify.playing : COPY.spotify.pausedState}
      title={playing ? COPY.spotify.playing : COPY.spotify.pausedState}
      className="flex h-9 w-6 items-center justify-center"
    >
      <Disc3
        aria-hidden="true"
        className={`h-5 w-5 ${playing ? 'text-brand-primary motion-safe:animate-spin motion-safe:[animation-duration:3s]' : 'text-text-muted'}`}
      />
    </span>
  );
}

function loadSource() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return saved && saved.id !== OLD_DEFAULT_ID ? saved : DEFAULT_SOURCE;
  } catch {
    return DEFAULT_SOURCE;
  }
}

export default function SoundSystem() {
  const [source, setSource] = useState(loadSource);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef(null);
  const [cover, setCover] = useState(null); // { image, title } from Spotify oEmbed

  // Player via the iFrame API so we know if music is playing.
  // playback: null (nothing played yet) | 'playing' | 'paused'
  const [playback, setPlayback] = useState(null);
  const [apiFailed, setApiFailed] = useState(false);
  const hostRef = useRef(null);
  const controllerRef = useRef(null);
  const uri = `spotify:${source.kind}:${source.id}`;
  const uriRef = useRef(uri);
  uriRef.current = uri;

  // Create the player once. The API swaps a placeholder element for its iframe,
  // so we hand it a plain div we create ourselves (not one React manages).
  useEffect(() => {
    let cancelled = false;
    loadSpotifyIframeApi()
      .then((api) => {
        if (cancelled || !hostRef.current) return;
        const placeholder = document.createElement('div');
        hostRef.current.appendChild(placeholder);
        api.createController(placeholder, { uri: uriRef.current, width: '100%', height: 352 }, (controller) => {
          if (cancelled) {
            controller.destroy?.();
            return;
          }
          controllerRef.current = controller;
          controller.addListener('playback_update', (e) => {
            const paused = e?.data?.isPaused;
            // Only show the record once something has actually played.
            setPlayback((prev) => (paused ? (prev ? 'paused' : null) : 'playing'));
          });
        });
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true); // fall back to the plain embed
      });
    return () => {
      cancelled = true;
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
      if (hostRef.current) hostRef.current.innerHTML = '';
    };
  }, []);

  // Switching playlists: load the new one into the existing player.
  useEffect(() => {
    setPlayback(null);
    controllerRef.current?.loadUri?.(uri);
  }, [uri]);

  // Fetch the cover art + name for the current playlist (public oEmbed, no login).
  useEffect(() => {
    let cancelled = false;
    setCover(null);
    const page = `https://open.spotify.com/${source.kind}/${source.id}`;
    fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(page)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        if (!cancelled) setCover({ image: data.thumbnail_url ?? null, title: data.title ?? '' });
      })
      .catch(() => {
        /* no cover: the disc fallback shows instead */
      });
    return () => {
      cancelled = true;
    };
  }, [source]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(source));
    } catch {
      /* storage full or blocked: the player still works for this visit */
    }
  }, [source]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function submit(e) {
    e.preventDefault();
    const parsed = parseSpotifyLink(draft);
    if (!parsed) {
      setInvalid(true);
      return;
    }
    setSource(parsed);
    setEditing(false);
    setDraft('');
    setInvalid(false);
  }

  function cancel() {
    setEditing(false);
    setDraft('');
    setInvalid(false);
  }

  // Fallback plain embed (theme=0 = Spotify's dark embed).
  const src = `https://open.spotify.com/embed/${source.kind}/${source.id}?utm_source=generator&theme=0`;

  return (
    // The section is just a small cover, as tall as the "+ New Hustle" button
    // (h-9). The full 352px player (with track list) drops down from the cover's
    // top edge and fades in on hover /
    // keyboard focus (or while the switch panel is open). It's hidden with
    // opacity + visibility, never unmounted, so music keeps playing.
    <div className="flex items-center gap-1">
      {playback && <RecordIndicator playback={playback} />}
    <section aria-label={COPY.spotify.label} className="group relative h-9 w-9 shrink-0">
      <button
        type="button"
        aria-label={COPY.spotify.showPlayer(cover?.title)}
        title={cover?.title || COPY.spotify.label}
        className="block h-9 w-9 overflow-hidden rounded-md border border-surface-border bg-surface-card focus:outline-none focus:ring-2 focus:ring-brand-accent"
      >
        {cover?.image ? (
          <img src={cover.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <Disc3 className="h-5 w-5 text-brand-primary" aria-hidden="true" />
          </span>
        )}
      </button>

      <div
        className={`absolute right-0 top-0 z-30 flex w-[min(480px,60vw)] items-start gap-2 [transition:opacity_200ms_ease-out,visibility_200ms_ease-out] ${
          editing ? 'visible opacity-100' : 'invisible opacity-0'
        } group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100`}
      >
        {apiFailed ? (
          <iframe
            key={src}
            title={COPY.spotify.iframeTitle}
            src={src}
            width="100%"
            height="352"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className={`block min-w-0 flex-1 rounded-xl border-0 shadow-2xl transition-[filter] duration-200 ease-out ${editing ? 'blur-sm' : ''}`}
          />
        ) : (
          <div
            ref={hostRef}
            className={`h-[352px] min-w-0 flex-1 overflow-hidden rounded-xl shadow-2xl transition-[filter] duration-200 ease-out [&_iframe]:block [&_iframe]:border-0 ${editing ? 'blur-sm' : ''}`}
          />
        )}

        {/* Switch-playlist button sits right where the cover was, so it's under
            the cursor when the player opens. Its column is transparent: no strip. */}
        <button
          type="button"
          onClick={() => (editing ? cancel() : setEditing(true))}
          aria-expanded={editing}
          aria-label={COPY.spotify.swap}
          title={COPY.spotify.swap}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-surface-border bg-surface-card text-text-muted shadow-lg hover:border-brand-accent hover:text-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
        >
          <Link2 className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Switch box opens on top of the player, inset from its top-right corner
            (the player's right edge is 36px button + 8px gap = 44px in). */}
        {editing && (
          <form
            onSubmit={submit}
            onKeyDown={(e) => e.key === 'Escape' && cancel()}
            className="absolute right-[56px] top-3 z-40 w-80 rounded-md border border-surface-border border-t-2 border-t-brand-primary bg-surface-card p-3 shadow-2xl"
          >
            {/* Recommended playlists: one click plays them */}
            <p id="playlist-presets" className="mb-1.5 text-xs font-medium text-text-muted">
              {COPY.spotify.recommended}
            </p>
            <div role="group" aria-labelledby="playlist-presets" className="mb-3 flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => {
                const active = preset.kind === source.kind && preset.id === source.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSource({ kind: preset.kind, id: preset.id });
                      cancel();
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-brand-accent ${
                      active
                        ? 'border-brand-primary bg-brand-primary font-semibold text-surface-page'
                        : 'border-surface-border text-text-primary hover:border-brand-accent hover:text-brand-accent'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <label htmlFor="playlist-link" className="mb-1 block text-xs font-medium text-text-muted">
              {COPY.spotify.pasteLabel}
            </label>
            <input
              id="playlist-link"
              ref={inputRef}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setInvalid(false);
              }}
              placeholder={COPY.spotify.placeholder}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'playlist-link-error' : undefined}
              className="w-full rounded border border-surface-border bg-surface-page px-2 py-1.5 font-mono text-[11px] text-text-primary placeholder:text-text-muted focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
            />
            {invalid && (
              <p id="playlist-link-error" className="mt-1 text-[11px] text-due-overdue">
                {COPY.spotify.invalid}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSource(DEFAULT_SOURCE);
                  cancel();
                }}
                className="mr-auto text-[11px] text-text-muted hover:text-brand-accent"
              >
                {COPY.spotify.reset}
              </button>
              <button
                type="button"
                onClick={cancel}
                className="rounded border border-brand-accent/60 px-2.5 py-1 text-xs text-brand-accent hover:bg-brand-accent/10"
              >
                {COPY.spotify.cancel}
              </button>
              <button
                type="submit"
                className="rounded bg-brand-primary px-2.5 py-1 text-xs font-semibold text-surface-page hover:bg-brand-accent"
              >
                {COPY.spotify.save}
              </button>
            </div>
          </form>
        )}
      </div>

    </section>
    </div>
  );
}
