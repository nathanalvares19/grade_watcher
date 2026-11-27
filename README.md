# Grade Watcher

Get a phone notification when new grades show up on [IITH Pulse](https://pulse.iith.ac.in).

## Setup

1. Install the [ntfy](https://ntfy.sh) app and subscribe to a random topic name.
2. Set `TOPIC` in `watch.js` to that name. Update `period_name` in `API` if the semester changed.
3. Log in to Pulse, open DevTools (`F12`) → **Console**, and paste `watch.js`.
4. Keep the tab open and the laptop awake. It checks every minute and logs `graded: N`.

Run `ping("test")` in the console to confirm your phone receives notifications.

## How it works

- Polls the same API the site uses, with the site's token from `sessionStorage`.
- Refreshes the 15-minute access token on `401` and retries on `5xx`.
- Notifies when the number of graded courses goes up, and notifies and stops if you get logged out.

> Topic names on ntfy are public. Pick a random one and don't commit it.
