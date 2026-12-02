# Town Weather

An Angular 22 app that shows the weather of any town in the world, with data from
[Open-Meteo](https://open-meteo.com). I use it to show how I write a small frontend when I care
about the unhappy paths as much as about the happy one: slow networks, late answers, missing
values, blocked storage, assistive technologies.

What it does, told as a series of visits, is in [docs/requirements.md](docs/requirements.md).

## Try it

With Node.js 24 (`nvm use` reads the exact version):

```bash
npm ci
npm start
```

The app is on <http://localhost:4200> and the weather data needs no registration.

You will see an "Invalid PrimeUI License" notice, because PrimeNG 22 wants a personal key and I do
not publish mine. The app works in the same way; to remove the notice, get a key (there is a
[free tier for individuals](https://primeui.dev/licenses/community)) and start the app with:

```bash
npm start -- --define "PRIMEUI_LICENSE='<your key>'"
```

`npm run build` accepts the same option.

## Where to look first

If you only have ten minutes, these are the files I would open.

**[`search-places.ts`](src/app/search/search-places.ts)** turns keystrokes into results. It is a
function from one stream to another, so its [tests](src/app/search/search-places.spec.ts) play
with virtual time and need neither Angular nor a fake server. The detail I like most is the
comparison with the previous text: repeated text is normally dropped, except after a failure,
when writing the same word again is exactly how a person retries.

**[`load-state.ts`](src/app/shared/async/load-state.ts)** gives every request the same five
possible situations. The compiler then refuses a template that reads the data before it has
arrived, and a failure is an ordinary value that does not break the stream it travels in.

**[`retryable-load.ts`](src/app/shared/async/retryable-load.ts)** adds the "try again" button to
any request. The error stays visible while the new attempt runs: replacing it with a placeholder
would remove the focused button from under the fingers of a keyboard user.

**[`listbox-navigation.directive.ts`](src/app/shared/a11y/listbox-navigation.directive.ts)** holds
the arrow, Enter and Escape handling of the suggestions, and knows nothing about towns.

**[`favorites-store.ts`](src/app/favorites/favorites-store.ts)** treats what it reads from the
browser as input from a stranger: an entry that does not look like a place is discarded and the
others survive.

## How the code is organised

The folders of `src/app` follow what the user sees (`search`, `place`, `weather`, `favorites`,
`home`), with three more around them:

- `api` is the only part that knows the Open-Meteo field names;
- `domain` has the types used everywhere else and the functions that build them from an answer;
- `shared` collects the pieces used by more than one feature.

If Open-Meteo were replaced tomorrow, the work would stay in the first two. Timings, limits and
addresses are injected from [`weather-config.ts`](src/app/config/weather-config.ts).

## Things I learned about Open-Meteo

- Looking up a place by id works but is not documented. An id that does not exist is answered
  with a 400, which the app reads as "no such place".
- Days must be requested in the time zone of the town. They are then handled as plain text dates,
  as converting them would move some of them to the day before.
- An unknown population is sent as zero and an unknown region as an empty text. Both are removed
  on arrival.
- The free service is only for non-commercial use. A commercial version would need a small
  backend that keeps the paid key away from the browser.

## Choices I would discuss

- **PrimeNG for a handful of widgets.** It costs bundle size, since the search field is on every
  page and brings the library into the first download (about 143 kB compressed in total). In
  exchange I get themes and accessible widgets that I do not have to maintain.
- **Signals and RxJS together.** Signals hold what is on screen, RxJS deals with time:
  waiting, cancelling, repeating. Each does the part the other is awkward at.
- **No end-to-end tests.** The 166 unit tests stop at the component level. A few Playwright
  journeys, one for each visit in the requirements, would be my next step.
- **"Today" can get old.** A page left open past midnight keeps yesterday's label until it is
  reloaded.

## Working on it

| To                              | Run                    |
| ------------------------------- | ---------------------- |
| run the tests while you write   | `npm test`             |
| run them once, as the CI does   | `npm run test:ci`      |
| check code and templates        | `npm run lint`         |
| fix the formatting              | `npm run format`       |
| turn on the Git hooks, one time | `npx lefthook install` |

GitHub Actions repeats formatting, lint, tests and build on each push to `main` and on each pull
request.

## Author

Ranieri Vannozzi, [ranierivannozzi.com](https://ranierivannozzi.com)
