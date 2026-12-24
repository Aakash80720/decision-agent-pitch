import { startStory } from './modules/story.js';
import { startFolders } from './modules/folders.js';
import { startNeeds } from './modules/needs.js';
import { startSorter } from './modules/sorter.js';
import { startFilm } from './modules/film.js';

const contact = import.meta.env.VITE_CONTACT;
if (contact) {
  const link = document.getElementById('contact');
  link.href = contact.includes('://') ? contact : `mailto:${contact}`;
  link.hidden = false;
}

startFolders();
startNeeds();
startSorter();
startFilm(import.meta.env.VITE_FILM);
startStory();
