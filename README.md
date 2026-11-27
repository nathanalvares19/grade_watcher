# pulse-grades

get a phone notification when new grades show up on [iith pulse](https://pulse.iith.ac.in).

## use

1. install the [ntfy](https://ntfy.sh) app and subscribe to a random topic name.
2. set `TOPIC` in `watch.js` to that name (and `period_name` in `API` if the semester changed).
3. log in to pulse, open devtools (`F12`) → console, paste `watch.js`.
4. keep the tab open and the laptop awake. it checks every minute and logs `graded: N`.

run `ping('test')` in the console to check your phone gets notifications.

## how it works

- polls the same api the site uses, with the site's token from `sessionStorage`.
- refreshes the 15-min access token on `401`, retries on `5xx`.
- notifies when the number of graded courses goes up; notifies and stops if logged out.
