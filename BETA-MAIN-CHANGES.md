# beta-main: what changed and why

`beta-main` starts from `main` and holds the first SaaS round of RedditLens. Test it here first; it goes to `main` only after the team has tested it.

## How to test

1. `git fetch origin` then `git switch beta-main`
2. Add the new values to your `.env` (see `.env.example`):
   - `OPENROUTER_API_KEY`: a key that can use Anthropic models
   - `OPENROUTER_MODEL=anthropic/claude-sonnet-5.5`
   - `OPENROUTER_FALLBACK_MODELS=google/gemma-4-26b-a4b-it`
3. `make up`. The postgres image must be rebuilt: it applies 5 new migrations (recovery codes, lowercase emails, activity log, comment permalink, Google account id).
4. Run one analysis on `r/freelance` and go through the checklist at the end.

## For customers

| Change | Why it matters |
|---|---|
| **Comments page** (sidebar → Comments) | Read every comment behind a report: filter by sentiment, search, sort, 25 per page, and see the positive / neutral / negative split |
| **Open on Reddit** | Every comment and every chat citation links to the original thread, so a claim can be checked in one click |
| **Better reports** (Claude Sonnet 5.5) | On the same 30 comments: 12 cited SWOT points instead of 2, in about 20 s, for about $0.05 per report |
| **No invented sources** | A report point whose citations do not exist is removed before it is saved |
| **CSV export of comments** | Download the filtered comments, with sentiment and Reddit link |
| **Copy as Markdown** | One click copies the report to paste in Notion, Slack or a doc |
| **Activity log** | Admins see logins, 2FA changes, invites and role changes for their organization |
| **2FA recovery codes** | Users who lose their phone can still sign in once, with a code, and get an email when one is used |
| **New design** | Landing page, sign-in, dashboard, billing, members, settings, analyses and chat widget |

## Security

| Change | Why |
|---|---|
| Emails stored in lowercase | `Bob@x.com` and `bob@x.com` were two accounts |
| Signup, invite and reset links work once | A leaked link could be replayed |
| 2FA: single-use token, 5 attempts, millisecond revoke check | Stops code guessing and token reuse right after logout |
| nginx: 30 API requests per minute per IP, burst 40 | Before, the limit only applied to requests with an API key; browsers had no limit. Burst 40 lets a user click through every page quickly without being blocked |
| A rate limit or server error no longer signs the user out | Before, any failed `/auth/me` call (429, 500, network) cleared the token; now only 401/403 does, other errors are retried |
| postgres-exporter reads its password from Vault | No database password in plain env |
| WAF exception for organization descriptions only | The shell-command rules blocked normal words like "Local"; attacks in that field and commands in other fields are still blocked |

## Sign in with Google (optional)

| Change | Why |
|---|---|
| "Continue with Google" on sign-in and sign-up, same flow as 42 | Most customers have a Google account; fewer passwords to forget |
| Accounts linked by Google's account id (`google_id`, new unique column), not only by email | Emails can change; a different Google account with the same email is refused |
| Only verified Google emails are accepted | Otherwise someone could create a Google account with your email and take over your account |
| Keys are optional: Vault seeds them empty and the button says "not set up yet" | Nothing breaks before the keys exist |
| Login page shows a message when 42 or Google sign-in fails | Before, a failed OAuth login returned to the form silently |

To turn it on: create an OAuth client in Google Cloud Console (redirect URI `https://localhost:8080/api/auth/google/callback`), put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`, then `docker compose restart vault` and `docker compose restart auth-svc`.

## Pipeline fixes

| Change | Why |
|---|---|
| Subreddit jobs read the top posts of the **month** | `top` without a time window means the last 24 hours, which is often empty on small subreddits |
| `r/name` works without `/top` | API users got a job that always failed |
| Empty Reddit result fails the job with a clear message | The scraper used to crash on an empty list |
| Model answer cut off at the token limit counts as a failure | A cut JSON used to be saved as an empty report; now the fallback model takes over |
| Factor keywords match whole words | A keyword inside a longer word no longer counted as a match |

## Monitoring

New Grafana dashboards: business, host, latency, postgres, redis, runtime, security and SLO. Existing panels were corrected (reporting buckets, backup results, WebSocket gauge).

## Checklist before merging to main

- [ ] `make up` on a clean machine boots with no restart loop
- [ ] Sign up, enable 2FA, sign out, sign in with a recovery code
- [ ] Run `r/freelance`: the report has cited points, the comments page lists the comments, "View on Reddit" opens the right comment
- [ ] Ask the chat a question: the sources open on Reddit
- [ ] A second organization gets 404 on the first organization's comments
- [ ] 60 fast API calls in a row: about the last 19 get 429, you stay signed in, and the page loads again after a minute
