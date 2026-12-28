# Critter Trail

A walk along a trail of grumpy critters. Each one asks its own kind of question, and right
answers cheer it up. Cheer a critter up on enough trails and it comes to live at your camp.

- **A trail** is five critters and three courage stars. A right answer fills one of a
  critter's hearts, and a fast one fills two. A wrong answer, or the clock running out,
  costs a star. The trail is done when every critter is cheered up, and cut short when the
  stars are gone.
- **Six critters, each with a kind of question it loves:** Dotty the ladybug counts,
  Tenner the frog adds up to 10, Chip the boulder takes away within 10, Twig the little
  tree adds up to 20, Digit the robot doubles, and Fiver the starfish knows the 5 and 10
  times tables.
- **The camp** is the collection. A critter cheered up on three trails becomes a friend
  and stands by the fire. One met but not yet a friend hangs back with paw prints for the
  trails so far, and one never met is a shape with a question mark on it.
- **The sky changes** with every trail walked: sunny with butterflies, night with a moon,
  stars and fireflies, and rain. Settings can keep the one a player likes best.
- **A player who can't read yet can play.** Counting shows berries to count, the answers
  have dots under them, the question can be read aloud, and the clock can be off.
- **Answering:** click or tap an answer, or press 1 to 4.
- **Settings**, on every screen: sound, the sky, and how to play.
- **"Back to the arcade"** is under every screen.
- **Everything is on one screen**, and the picture keeps its size from the camp to the
  trail and back.
- **Less motion for anyone who asks for it:** with the device's "reduce motion" on,
  nothing bobs, flies or falls, and the game plays the same.

## In the arcade

At `/play/critter-trail/` it loads the arcade's script, `jamma`, from `/jamma.js`, and
uses it the way [the arcade's contract](https://github.com/regal-beagle-dev/arcade/blob/main/docs/api.md)
tells every game to:

- It opens on **"Who is playing?"**, with each player drawn beside their name. Picking one
  goes straight to their camp. There is no "start new": a camp is a collection, and a slip
  of the finger shouldn't empty it.
- **The hero on the trail is the player's own avatar**, from `jamma.avatarUrl`.
- **The arcade says what is asked.** The game asks `jamma.math()` for the facts whoever is
  playing practices. A critter asks its own kind, narrowed and never widened, so a player
  only meets the critters they are ready for. Whether there is a clock, whether questions
  are read aloud and how many answers there are to choose from are the arcade's too.
- **A fast answer can pay more.** With the clock on, each question says how long there is
  to answer, as `seconds`, and the arcade pays a bonus by the seconds that were left.
- **One trail is one run.** It reports the trail as started, each question as it is asked,
  every answer as a pick and the clock running out as time up, then the trail as passed or
  failed. It finishes `won` or `lost`, with the score and how many were right, wrong, fast
  and missed.
- **The camp is the save:** how many trails each critter has been cheered up on, and how
  many trails there have been. It is saved after every trail and follows the player to
  another computer.
- **Stop** ends the session and goes back to "Who is playing?". So does half an hour with
  no key press, click or tap.
- **It says what a grown-up can adjust**, in `arcade.json`: how many critters are on a
  trail, how many right answers cheer one up, how many trails make a friend, and how long
  there is to answer. Each can be set for everyone or for one player. Settings links to
  `/grown-ups#critter-trail`, the arcade's page for it.
- **It is light or dark with the rest of the arcade.** The meadow has its own sky.

Anywhere else there is no `/jamma.js`. The game then skips the menu and plays with a
stand-in hero and its own questions, nobody playing, nothing recorded, and a camp that
lasts until the page is shut.

The image serves every file with `Cache-Control: no-cache`, so a browser checks before it
reuses one and a new release reaches everyone the next time they open the game.

## What is where

| Path                     | What it is                                                         |
| ------------------------ | ------------------------------------------------------------------ |
| `site/js/cast.js`        | The critters, and the kind of question each one loves              |
| `site/js/trail.js`       | The rules of a trail: who is met, cheer, courage, score            |
| `site/js/camp.js`        | The save: who has been cheered up, and who is a friend             |
| `site/js/sky.js`         | Which sky is out                                                   |
| `site/js/settings.js`    | A player's choices, and the rules a grown-up set                   |
| `site/js/facts.js`       | Questions for when there is no arcade to ask                       |
| `site/js/clock.js`       | The time to answer, which can be paused                            |
| `site/js/sounds.js`      | The sounds, made from plain tones                                  |
| `site/js/art/`           | Every picture, drawn in code: critters, the meadow, the camp       |
| `site/js/stage.js`       | Everything that is drawn and everything that moves                 |
| `site/js/main.js`        | The screens, and everything said to the arcade                     |

A new critter is a drawing in `site/js/art/critters.js`, in four moods, and a line in
`site/js/cast.js`. The tests check that every critter in the cast has its pictures.

## Run it

```sh
python3 -m http.server -d site 8080
npm test
```

## Release it

Merging to `main` is the release. Set the version in `site/js/version.js` in the pull
request that should ship. When `main` gets a version that has no tag yet, GitHub Actions
publishes `ghcr.io/regal-beagle-dev/critter-trail:<version>` and tags the commit it
built. A merge that leaves the version alone publishes nothing.
