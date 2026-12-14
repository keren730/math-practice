// Starts the app. Importing the view modules registers the screens.
import './ui/views.js';
import './ui/class-view.js';
import { loadAll } from './storage.js';
import { setInvite } from './state.js';
import { inviteFrom } from './model/classboard.js';
import { classPush } from './cloud.js';
import { hist, route } from './ui/shell.js';
import { installEvents } from './ui/actions.js';

export function boot() {
  loadAll();                                   // saved progress, level, best scores
  setInvite(inviteFrom(location.search));      // an invite link opened this page
  installEvents();
  hist('replace', { s: 'welcome' });
  route('welcome');
  classPush(true);                             // refresh this kid's entry on the class board
}
