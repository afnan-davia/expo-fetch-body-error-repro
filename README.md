# expo/fetch: body read failures are not `FetchError`

Minimal reproduction for an `expo/fetch` issue: a network failure while the
response body is read rejects with a plain `Error` carrying the raw native
message (sometimes empty), while a failure before the response rejects with
`FetchError` (`fetch failed: …`).

## Run

```sh
bun install            # or npm install
node server.mjs          # terminal 1: test server on :3000
npx expo run:android     # terminal 2 (Android emulator)
npx expo run:ios         # or the iOS simulator
```

The app runs the five cases on launch and prints each rejection (also logged
to the Metro console). Press **Run** to repeat.

`server.mjs` answers `200` with a first chunk, then destroys the socket:
`/` with a chunked body, `/length` with a `Content-Length` it never meets.
