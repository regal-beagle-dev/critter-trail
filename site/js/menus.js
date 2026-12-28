// The two menus that open over the camp: the book of critters, and the signpost where a
// trail is picked. Each draws what it is handed and says what was pressed.

import { heart, paw } from './art/bits.js';
import { critterPicture, critterShadow } from './art/critters.js';

const made = (tag, name, text) => {
  const element = document.createElement(tag);
  element.className = name;
  if (text !== undefined) element.textContent = text;
  return element;
};

/**
 * Fills the book with a page for every critter: its picture, its name, what it loves, and
 * how near it is to being a friend. The ones by the fire are marked. Pressing one that has
 * been met calls `onBring` with its id. One never met is a shape, and can't be pressed.
 */
export function fillBook(book, pages, onBring) {
  const friends = pages.filter((each) => each.friend).length;
  book.querySelector('.count').textContent = `${friends} of ${pages.length} are friends.`;
  book.querySelector('.pages').replaceChildren(
    ...pages.map(({ critter, friend, met, paws, of, byFire, sign }) => {
      const known = friend || met;
      const page = made('button', `page ${friend ? 'pal' : met ? 'shy' : 'stranger'}`);
      page.type = 'button';
      page.disabled = !known;
      page.innerHTML = known ? critterPicture(critter.kind, friend ? 'happy' : 'warming') : critterShadow(critter.kind);
      page.append(made('span', 'called', known ? critter.name : '???'));
      if (!known) {
        page.setAttribute('aria-label', 'A critter not met yet');
        return page;
      }
      page.setAttribute('aria-pressed', String(byFire));
      const loves = made('span', 'loves');
      loves.append(made('b', 'sign', sign), ` ${critter.loves}`);
      page.append(loves);
      if (friend) {
        const badge = made('span', 'badge');
        badge.innerHTML = `${heart()} Friend`;
        page.append(badge);
      } else {
        const prints = made('span', 'paws');
        prints.innerHTML = paw().repeat(of);
        [...prints.children].forEach((print, nth) => print.classList.toggle('done', nth < paws));
        prints.setAttribute('role', 'img');
        prints.setAttribute('aria-label', `Cheered up on ${paws} of ${of} trails`);
        page.append(prints);
      }
      if (byFire) page.append(made('span', 'by-fire', 'By the fire'));
      page.addEventListener('click', () => onBring(critter.id));
      return page;
    }),
  );
}

/**
 * Fills the signpost: "Everything", a button for each kind of fact the player practices,
 * and the faces of the critters a trail about the ones picked would meet. `picked` is the
 * kinds picked, or nothing for everything. `onPress` is called with a kind, or with nothing
 * for "Everything".
 */
export function fillSignpost(post, kinds, picked, critters, onPress) {
  const everything = post.querySelector('.everything');
  everything.setAttribute('aria-pressed', String(picked.length === 0));
  everything.onclick = () => onPress();

  post.querySelector('.kinds').replaceChildren(
    ...kinds.map(({ skill, name, sign }) => {
      const kind = made('button', 'kind');
      kind.type = 'button';
      kind.setAttribute('aria-pressed', String(picked.includes(skill)));
      kind.append(made('b', 'sign', sign), made('span', 'named', name));
      kind.addEventListener('click', () => onPress(skill));
      return kind;
    }),
  );

  const meets = post.querySelector('.meets');
  meets.innerHTML = critters.map((each) => critterPicture(each.kind, 'happy')).join('');
  meets.setAttribute('aria-label', `You will meet ${critters.map((each) => each.name).join(', ')}`);
}
