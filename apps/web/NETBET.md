# NetBet timeline (netbet.stakeholders.cc)

One page, two places:

- **Source:** Davit's private claude.ai artifact "NetBet Italy migration timeline". It is the copy he edits.
- **Live:** `apps/web/public/netbet/index.html`, served on netbet.stakeholders.cc (noindex, no login).

Both are the same file. On netbet.stakeholders.cc the page talks to `/api` (`src/netbet-api.js`).
Anywhere else (the claude.ai copy) it reads and writes the same D1 database through the viewer's
Cloudflare connector, with the same checks. Both show the same edits.

## What lives where

- **Plan content** (rows, dates, gates, plan items): in the page, in `var ROWS` and `var GATES`.
  A push replaces it.
- **What people do on the page** (responsible, names, done, sub-items, added actions, deletes):
  in D1 `netbet-timeline` (binding `NETBET_DB`), keyed by item id. A push never touches it.
  - `a:<item id>`: edits on a plan item. It also keeps the item's text as `label`.
  - `s:<random id>`: sub-items added on the page, attached to a row id (a main timeline item). Older
    ones saved under an action show at row level.
  - `history`: every change, with Undo on the page.

## Rules for ids

- Never change or reuse an item id (`"id":"req-3"`) or a row id (`"id":"req"`). Edits hang on them.
- Changing an item's text, dates, order or default responsible is fine: edits stay.
- A new item needs a new id that has never been used (for example `req-11`, or `req-new-1`).
- Removing an item or a row keeps its saved edits in the database. The page lists them under
  "saved edits are on items no longer in the plan", below Recent changes. Putting the item back
  with the same id brings the edits back.

## Push

1. Download the artifact's current `index.html` (or ask Claude to fetch it).
2. Copy it over `apps/web/public/netbet/index.html` on a new branch.
3. Run `node apps/web/scripts/netbet-check.mjs` from the repo root. It lists items whose text changed,
   items or rows removed since `main`, and repeated or invalid ids. Removed ids stop the check until you
   add `--allow-removed`.
4. Open a PR and merge it to `main`. Workers Builds deploys `stakeholders-cc`.

- **Joined rows:** when rows are joined, give the joined row a new id and map every old row id to it in `ROWALIAS` in the page. Sub-items saved under an old id then show under the joined row. Never remove an entry from `ROWALIAS`. `netbet-check.mjs` will list the old ids as removed rows, so run it with `--allow-removed` for that push.
