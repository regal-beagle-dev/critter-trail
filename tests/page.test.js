import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');
const page = read('index.html');
const scripts = ['js/main.js', 'js/stage.js', 'js/menus.js'].map(read).join('\n');

// The one-word class names in a piece of text, as a selector would name them.
const named = (text, pattern) => [...text.matchAll(pattern)].map((found) => found[1]);

test('everything the game looks up on the page by one name is there, once', () => {
  const looked = new Set(named(scripts, /(?:find|querySelector)\('\.([a-z-]+)'\)/g));
  const classes = named(page, /class="([^"]+)"/g).flatMap((list) => list.split(' '));

  for (const name of looked) {
    assert.equal(classes.filter((each) => each === name).length, 1, `.${name} should be on the page once`);
  }
});

test('a name the page gives to one thing isn’t also put on things as they change', () => {
  const classes = new Set(named(page, /class="([^"]+)"/g).flatMap((list) => list.split(' ')));
  const toggled = new Set([
    ...named(scripts, /classList\.(?:add|remove|toggle)\('([a-z-]+)'/g),
    ...named(scripts, /bounce\([^,]+, '([a-z-]+)'/g),
  ]);
  // These are meant to be shared: a screen and a paw print can both be "done".
  const shared = new Set(['done']);

  for (const name of toggled) {
    assert.ok(!classes.has(name) || shared.has(name), `.${name} is both a thing on the page and a state`);
  }
});
