"""A regular player should not recover a call from the two tail cues alone."""
from collections import defaultdict
from unittest import TestCase

from tools.build_routes import CARDS, compile_routes


class TailTests(TestCase):
    def test_every_tail_matches_two_calls(self):
        pairs = defaultdict(list)
        for card in compile_routes(CARDS):
            pairs[tuple(card["beats"][3:])].append(card["beats"][:3])
        self.assertEqual(sorted(map(len, pairs.values())), [2, 2, 2, 2])

    def test_no_shared_call_position_within_a_pair(self):
        first = {}
        for card in compile_routes(CARDS):
            opening = card["beats"][:3]
            tail = tuple(card["beats"][3:])
            if tail in first:
                self.assertTrue(all(x != y for x, y in zip(first[tail], opening)))
            first[tail] = opening

    def test_incomplete_pair_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "pair"):
            compile_routes({k: v for k, v in CARDS.items() if k != "echo"})

    def test_shared_opening_position_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "position"):
            compile_routes({"left": ("sun","peak","ripple","peak","spark"),
                            "right": ("sun","spark","sun","peak","spark")})
