# Critter Trail

A math game for the arcade: a walk along a trail of grumpy critters, each cheered up by
right answers. Plain JavaScript modules and one page, with no build step and nothing to
install, shipped as a small container of static files.

## Read first

- `README.md` says how the game plays, and "What is where" says what each file is for.
  Keep it true: a change to how the game plays changes its paragraph too.
- The contract, `../arcade/docs/api.md`, in the arcade repository
  (`regal-beagle-dev/arcade`), checked out beside this one. The game reaches the arcade
  only through `jamma`, the script it loads from `/jamma.js`, and only in the ways that
  page gives.
- `../arcade/CLAUDE.md`: which repository is which, and how a release is pinned.

## Rules

- **The contract changes first.** If the game needs something `jamma` doesn't have, stop
  and say so. It is added to the contract page, then to the lobby, and only then used
  here.
- **The game has to play on any arcade, and on none.** Ask for anything newer only if it
  is there. With no `/jamma.js` at all it skips the menu of players and records nothing.
- **It is a game of its own.** Nothing is taken from an existing game: no names,
  characters, art, music or levels.
- **The repository and its image are public.** No real names, photographs or recordings
  of anybody go in them.
- **Never point a test, or a browser you drive, at the real arcade.** Everything it is
  sent is kept for good. Use the stand-in below.
- **Build what was asked for**, and nothing for later.
- Don't change another repository to make this one work, except the one line that pins a
  release, below.

## What this game keeps to

`README.md` says each of these at more length. A change that looks like polish can break
one without a test noticing.

- **How hard it is belongs to the grown-up.** Every question comes from `math.ask`, for
  the facts whoever is playing practices. The game can narrow a question and never widen
  it, and nothing here makes one easier or harder.
- **A player who can't read yet can play.** Anything new that matters has a picture or a
  sign as well as words, and still works with the questions read aloud and the clock off.
- **A camp is a collection, and nothing empties it.** There is no "start new". The camp
  is the save, and one kept by an older version still has to open: `site/js/camp.js`
  reads it.
- **Everything is on one screen**, and the picture keeps its size from the camp to the
  trail and back.
- **Less motion for anyone who asks for it.** With the device's "reduce motion" on,
  nothing bobs, flies, flashes or falls, and the game plays the same. Anything new that
  moves stays still then too.
- **Every picture is drawn in code**, in `site/js/art/`. There are no image files. A new
  critter is a drawing in four moods, a canvas for its battle, and a line in the cast.
- **One trail is one run**, and everything asked and answered is told to the arcade as it
  happens. A change to a trail keeps that true.
- **The arcade draws the player.** The hero is `jamma.figure`, asked for a move by name.
  The game never draws a limb.

## How it is written

- `site/` is exactly what ships. There are no dependencies, and no step between a file
  and the browser.
- One thing to a file, named for it. What the game does is worked out apart from what is
  drawn, in plain functions that have tests.
- Comments are plain words saying what something is and why. Write them the way the ones
  already there are written.
- A test's name is a sentence about what the game does. A rule that changes has its test
  changed or added with it.
- A name on the page means one thing. `tests/page.test.js` fails when the game looks up a
  class that isn't on the page exactly once, or uses one both for a thing and for a state.

## See it and check it

```sh
npm test                 # Node's own test runner. CI runs the same.
node dev/serve.mjs       # http://127.0.0.1:8180/play/critter-trail/
node dev/kit.mjs         # once, and again when the lobby's figures change
```

- `dev/serve.mjs` serves the game the way the arcade does, with `dev/jamma.js` standing
  in for the arcade: four made-up players, a camp kept in the browser, and nothing sent
  anywhere. Another port is `PORT=8181 node dev/serve.mjs`, for when somebody else is
  using that one.
- **The address says what a grown-up set.** The game's own settings by their keys,
  `?critters-a-trail=1&cheers-a-critter=2` for a short trail. And the player's facts:
  `?skills=count,add` for one who only counts and adds, `?clock=off`, `?aloud=on`, and
  `?choices=2`. Try a change as the youngest player would meet it, and as the oldest.
- `dev/kit.mjs` builds the arcade's moving figures out of `../lobby`, which needs its
  packages installed. Without them the stand-in still works, and the hero is a stand-in.
- **Look at what you changed.** Tests don't see a card that no longer fits or a critter
  that jumps. Drive the stand-in with Playwright, which the lobby has installed
  (`createRequire('../lobby/')`), and look at the pictures: the camp, the signpost, a
  trail, a battle, the book and the card at the end, on a tablet's screen and a short
  one, in WebKit as well as Chromium, and with reduced motion.
  - The big buttons pulse, so Playwright never finds them still: click with
    `{ force: true }`.
  - What the game told the stand-in is in `globalThis.lastRun`, which is how a script
    knows the right answer to the question on the screen.
  - `HOOKS=file.js node dev/serve.mjs` adds a file to the end of `main.js`, for a script
    that has to set something up.
  - A camp is kept in the browser's own storage under `critter-trail-dev:<player>`. A
    script can put one there to start from a camp full of friends.
- Say what you checked and what you didn't. A script walking a trail is not a child
  playing it on a tablet.

## Getting a change to the arcade

1. **Branch** off `main` as `crr/<what-it-does>`. Commit as you go, one thing to a
   commit: a subject that starts with what the commit does, and a body that says why.
2. **Set the version** in `site/js/version.js`, in the pull request that should ship:
   the middle number for something new to see or play, the last for a fix.
3. **Push the branch and open a pull request.** CI runs `npm test`. The owner merges it.
   Don't merge it yourself.
4. **Merging is the release.** The `image` workflow publishes
   `ghcr.io/regal-beagle-dev/critter-trail:<version>` and tags the commit. Watch it finish:
   `gh run list --repo regal-beagle-dev/critter-trail --workflow image --branch main --limit 1`.
5. **Pin it.** Nothing reaches the arcade until the arcade repository names the new
   version, as `tag:` in `deploy/games/critter-trail/values.yaml`. `../arcade/CLAUDE.md` says how
   that pull request is made and who merges it. Merging that one is the deploy.
6. **The owner checks the rollout**, with the commands in `../arcade/README.md`. An agent
   has no way in to the cluster.

A release isn't done until step 5 is merged. When handing work back, finish with
numbered steps and the exact commands: what to merge, then what to look at.
