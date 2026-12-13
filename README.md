# Lyrics to Haiku

Turn a song into a three-line poem. Search by artist and title to get an English haiku, a second version in the song’s language when applicable, and up to five emotion scores. A short audio preview appears when iTunes has one.

![Sample haiku with three emotion scores](sample.png)

## Try it without a key

Use Node.js 22 or later with npm. From the repository root, run

```sh
cd lyrics-haiku-server
npm ci
npm test
npm start
```

Open [the local app](http://127.0.0.1:3000/) and choose **Try a sample without an API key**. The sample is fixed and runs without external requests.

> Rain taps the last train  
> A song slips through wet windows  
> Dawn hums it again

## Generate a poem

Set `OPENAI_API_KEY` in the server environment and restart the server. Keep the key out of the browser and Git. The default model is `gpt-4-turbo`. Set `OPENAI_MODEL` to choose another Chat Completions model that supports JSON output.

1. The browser requests lyrics from lyrics.ovh and an optional preview from iTunes using the artist and title.
2. The browser posts the lyrics to the local Express endpoint `POST /generate-haiku`.
3. The server calls OpenAI and validates the response. The browser displays the poem and ranks the emotions. Scores are independent estimates and may add up to more than 100%.

Live searches depend on third-party availability and can incur API charges. Use lyrics you have permission to send. This server binds to loopback for local use. Add authentication and usage limits before hosting it publicly.

## Verification

The Node test suite covers static file access, input validation, missing credentials, cross-origin rejection, bilingual output and provider errors. It uses simulated provider responses. The demo, missing-key message and simulated live flow were also checked in Chrome. Live provider availability and poem quality remain unverified.
