# Lyrics to Haiku

[**Play the demo**](https://zeyneperol05.github.io/lyrics-to-haiku/) · [Mobile preview](mobile.png) · [Test runs](https://github.com/zeyneperol05/lyrics-to-haiku/actions/workflows/verify.yml)

How much of a song can you keep in three lines? Play **Last Train**, switch between English and Turkish, then copy the poem. Try **Salt Air** for Italian or **Afterglow** for an English-only track.

![The Last Train scene, poem and emotion scores](sample.png)

## Two ways to explore

| | GitHub Pages | Local app |
| --- | --- | --- |
| Poetry | Three curated examples | Examples plus optional AI generation |
| Audio | Twelve-second melodies synthesized with Web Audio | Sample melodies plus optional iTunes previews |
| Data | No external API requests or keys | Live search requires a server-side OpenAI key |

## Try it without a key

Use Node.js 22 or later. From the repository root, run

```sh
cd lyrics-haiku-server
npm ci
npm test
npm start
```

Open [the local app](http://127.0.0.1:3000/). The three sample tracks work immediately.

## Generate a poem locally

Set `OPENAI_API_KEY` in the server environment and restart the app. Keep the key out of the browser and Git. The default model is `gpt-4-turbo`. Use `OPENAI_MODEL` to select a compatible Chat Completions model with JSON output.

Choose **Search songs** and enter an artist and title. The browser requests lyrics from lyrics.ovh. Express sends the lyrics to OpenAI and validates the response. The interface displays up to five independent emotion scores. An optional iTunes preview loads separately, so a failed preview cannot block the poem.

Live search depends on external services and may incur charges. Use lyrics you have permission to send. The server binds to loopback for local use.

## Design decisions

- **One TypeScript contract.** The [poem parser](lyrics-haiku-server/src/client/poem.ts) checks the API response, rejects invalid scores and removes duplicate translations.
- **No server in the public build.** The local Express server enables search. GitHub Pages receives only the compiled browser files and original sample content.
- **Mobile interaction.** A single column keeps the player and language switch within reach. Switching tracks stops playback and cancels pending requests.

## Tests and deployment

Run `npm test` in `lyrics-haiku-server` for the strict TypeScript build and [Node tests](lyrics-haiku-server/server.test.js). For the [browser suite](lyrics-haiku-server/tests/demo.spec.ts), use Python 3 and Chrome locally, then run `npm run e2e`.

[GitHub Actions](.github/workflows/verify.yml) runs both suites on pull requests and pushes to main. It publishes only after tests pass on main. Browser tests use widths of 320, 390 and 1280 pixels. External services are simulated, so the suite does not verify live provider availability or model quality.
