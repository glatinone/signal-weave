/* Twin Tails: only disclose the paired alternatives once both turns finish. */
(function(root) {
  'use strict';
  const tail = card => card.beats.slice(-2).join(':');
  function choose(deck, previous, random = Math.random) {
    const pool = deck.filter(card => !previous || tail(card) !== tail(previous));
    if (!pool.length) throw new Error('No new tail available.');
    return pool[Math.floor(random() * pool.length)];
  }
  function debrief(state, deck) {
    if (state.phase !== 'result') return null;
    const match = deck.filter(card => tail(card) === tail(state) && card.id !== state.card);
    if (match.length !== 1) throw new Error('Expected exactly one twin.');
    const labels = xs => xs.map(k => k + 1).join(' ');
    const gap = state.beats.findIndex((k, i) => state.attempts[1][i] !== k);
    return {
      call: labels(state.beats.slice(0,3)),
      other: labels(match[0].beats.slice(0,3)),
      tail: labels(state.beats.slice(3)),
      gap: gap < 0 ? null : gap + 1
    };
  }
  const api = {choose, debrief};
  if (typeof module !== 'undefined') module.exports = api;
  else root.BoothTwins = api;
})(typeof window === 'undefined' ? globalThis : window);
