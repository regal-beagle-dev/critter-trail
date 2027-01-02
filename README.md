# Critter Trail

A walk along a trail of grumpy critters. Each one asks its own kind of question, and right
answers cheer it up. Cheer a critter up on enough trails and it comes to live at your camp.

- **A trail** is three critters and three courage stars. Each critter has five hearts to
  fill: a right answer fills one, and a fast one fills two. A wrong answer, or the clock
  running out, costs a star. The trail is done when every critter is cheered up.
- **Out of stars is game over.** A sad little tune, a card that says so, and one way on:
  back to camp, to try again.
- **A critter's last trail is a battle to capture it.** Every other meeting is side by
  side on the path. The one that would make a critter a friend is face to face, in an
  arena of its own: a dark place split by a bolt of light, the hero in the near half and
  the critter in the far one, painted in that critter's colors. A right answer lands like
  a hit, a miss shakes the picture, and the last heart closes rings of light round the
  critter. A fast answer earns nothing extra there, in hearts or in points.
- **Nineteen critters, each with a kind of question it loves.** Dotty the ladybug, Puff
  the cloud, Button the mushroom and Luna the moon count. Tenner the frog, Twig the little
  tree, Disco the snail and Petal the sunflower add. Chip the boulder, Drip the water
  drop, Flurry the snowman and Echo the bat take away. Digit the robot, Starry the
  starfish, Buzz the bee and Octo the octopus multiply. Split the crystal, Slice the
  watermelon and Ember the flame share.
- **Each one moves in a way of its own.** They all bob, blink and glance about. Buzz's
  wings beat, Disco's mirror-ball shell flashes while it grooves, Ember flickers, Puff
  hovers, Twig drops a leaf. A grumpy one lets off steam, a glad one hops twice, and one
  full of joy turns right round.
- **How hard it is belongs to the grown-up, not the critter.** A critter that counts, adds
  or takes away asks exactly what was set for that player in the arcade: up to 5 for one
  kid, up to 100 for another. The times-table critters each love a few tables, and between
  them cover 1 to 12, so a player meets the ones whose tables they practice and is asked
  every table they practice.
- **The signpost picks the trail:** everything the player practices, or only some kinds of
  it. A trail about taking away meets Chip, and nobody asks a sum.
- **The camp** is the collection. A critter cheered up on three trails becomes a friend.
  Three sit by the fire, and the book has them all: who is a friend, who has been met and
  how many trails they have been cheered up on, and who is still a shape with a question
  mark. Pressing one in the book brings it to the fire.
- **The camp answers a touch.** A critter hops, the hero waves, the fire throws sparks, and
  the tent changes: a ridge tent, a dome, or a striped bell tent. Anywhere else it is the
  sky's turn: butterflies and birds on a sunny day, a shooting star at night, thunder and
  lightning in the rain.
- **The sky changes** with every trail walked: sunny, night with a moon, stars and
  fireflies, and rain. In the rain a cover goes up over the camp, and the hero carries an
  umbrella on the trail. Settings can keep the sky a player likes best.
- **A player who can't read yet can play.** Counting shows berries to count, the question
  can be read aloud, the clock can be off, and every kind of fact has a sign of its own.
- **Answering:** click or tap an answer, or press 1 to 4.
- **Settings**, on every screen: sound, the sky, and how to play.
- **"Back to the arcade"** is under every screen.
- **Everything is on one screen**, and the picture keeps its size from the camp to the
  trail and back.
- **Less motion for anyone who asks for it:** with the device's "reduce motion" on,
  nothing bobs, flies, flashes or falls, and the game plays the same.

## In the arcade

At `/play/critter-trail/` it loads the arcade's script, `jamma`, from `/jamma.js`, and
uses it the way [the arcade's contract](https://github.com/regal-beagle-dev/arcade/blob/main/docs/api.md)
tells every game to:

- It opens on **"Who is playing?"**, with each player drawn beside their name. Picking one
  goes straight to their camp. There is no "start new": a camp is a collection, and a slip
  of the finger shouldn't empty it.
- **The hero is the player's own avatar, with a body that moves.** `jamma.figure` gives the
  player as the arcade draws them, and the game asks it for a move by name: it turns side
  on and walks along the trail, jumps for a right answer, flinches at a wrong one, cheers a capture, slumps
  when a trail is lost, and waves when poked at camp. In the rain it holds the umbrella in
  its hand. On an arcade that doesn't have `jamma.figure` yet, the hero is the picture from
  `jamma.avatarUrl`, moved as a whole, as it was before.
- **The arcade says what is asked.** The game asks `jamma.math()` for the facts whoever is
  playing practices, and every question comes from `math.ask`. The only narrowing a
  critter does is to its own times tables, so a player only meets the critters whose facts
  they practice, and nothing is ever made easier or harder than a grown-up set it. Whether
  there is a clock, whether questions are read aloud and how many answers there are to
  choose from are the arcade's too.
- **A fast answer can pay more.** With the clock on, each question says how long there is
  to answer, as `seconds`, and the arcade pays a bonus by the seconds that were left. In
  the battle to capture a critter the game leaves `seconds` out, so nothing is paid for
  speed there.
- **One trail is one run.** It reports the trail as started, each question as it is asked,
  every answer as a pick and the clock running out as time up, then the trail as passed or
  failed. It finishes `won` or `lost`, with the score and how many were right, wrong, fast
  and missed.
- **The camp is the save:** how many trails each critter has been cheered up on, how many
  trails there have been, the tent, who sits by the fire, and the kinds of fact the last
  trail was about. It is saved after every trail, and a moment after a change at the camp,
  and it follows the player to another computer.
- **Stop** ends the session and goes back to "Who is playing?". So does half an hour with
  no key press, click or tap.
- **It says what a grown-up can adjust**, in `arcade.json`: how many critters are on a
  trail (1 to 8), how many right answers cheer one up (2 to 10), how many courage stars
  there are (1 to 6), how many trails make a friend, how long there is to answer, and
  whether a critter's last trail is a battle or never is. Each can be set for
  everyone or for one player. Settings links to `/grown-ups#critter-trail`, the arcade's
  page for it.
- **It is light or dark with the rest of the arcade.** The meadow has its own sky.

Anywhere else there is no `/jamma.js`. The game then skips the menu and plays with a
stand-in hero and its own questions, nobody playing, nothing recorded, and a camp that
lasts until the page is shut.

The image serves every file with `Cache-Control: no-cache`, so a browser checks before it
reuses one and a new release reaches everyone the next time they open the game.

## What is where

| Path                     | What it is                                                         |
| ------------------------ | ------------------------------------------------------------------ |
| `site/js/cast.js`        | The critters, what each loves, and a trail about some kinds only   |
| `site/js/trail.js`       | The rules of a trail: who is met and how, cheer, courage, score    |
| `site/js/camp.js`        | The save: friends, the tent, and who sits by the fire              |
| `site/js/sky.js`         | Which sky is out                                                   |
| `site/js/settings.js`    | A player's choices, and the rules a grown-up set                   |
| `site/js/facts.js`       | Questions for when there is no arcade to ask                       |
| `site/js/clock.js`       | The time to answer, which can be paused                            |
| `site/js/sounds.js`      | The sounds, made from plain tones                                  |
| `site/js/art/`           | Every picture, drawn in code: critters, the meadow, the camp       |
| `site/js/stage.js`       | Everything that is drawn and everything that moves                 |
| `site/js/menus.js`       | The book of critters, and the signpost where a trail is picked     |
| `site/js/main.js`        | The screens, and everything said to the arcade                     |

A new critter is a drawing in `site/js/art/critters.js`, in four moods, a canvas for its
battle in `site/js/art/scene.js`, and a line in `site/js/cast.js`. The tests check that
every critter in the cast has its pictures and its canvas, that
every times table from 1 to 12 has a critter, that no critter makes a grown-up's numbers
smaller, and that no name on the page means two things.

## Run it

```sh
python3 -m http.server -d site 8080   # by itself, with no arcade
node dev/serve.mjs                    # with a stand-in arcade, at /play/critter-trail/
npm test
```

By itself the game has no players to pick from, a stand-in hero, and a camp that lasts
until the page is shut. `dev/serve.mjs` serves it the way the arcade does, with
`dev/jamma.js` in place of the arcade's script: four made-up players, a camp kept in the
browser, and what a grown-up set read from the address, such as `?skills=count&clock=off`.
`node dev/kit.mjs` builds the arcade's moving figures for it out of the lobby repository
checked out beside this one. None of `dev/` is in the image.

## Release it

Merging to `main` is the release. Set the version in `site/js/version.js` in the pull
request that should ship. When `main` gets a version that has no tag yet, GitHub Actions
publishes `ghcr.io/regal-beagle-dev/critter-trail:<version>` and tags the commit it
built. A merge that leaves the version alone publishes nothing.
