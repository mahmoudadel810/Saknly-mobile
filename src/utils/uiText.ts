import emojiRegex from 'emoji-regex';

// Only for app-owned display strings. Keep submissions, listing copy, names and comments intact.
// Match whole sequences on Hermes without stripping joiners used in Arabic words.
const emoji = emojiRegex();
const arrows = /[\u2190-\u21ff\u25b2\u25bc\u2794-\u27be]/g;
const marks = /[\u2605\u2606\u2713-\u2718\u2726-\u2734\u2747\ufe0f]|\ud83c[\udde6-\uddff]/g;

export const uiText = (value: string): string =>
  value
    .replace(emoji, (symbol) => (/^[©®™]$/.test(symbol) ? symbol : ' '))
    .replace(arrows, ' ')
    .replace(marks, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
