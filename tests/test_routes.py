import json
import tempfile
import unittest
from pathlib import Path
from tools.build_routes import CARDS, SYMBOLS, compile_routes

class DeckTests(unittest.TestCase):
    def test_eight_cards(self):
        self.assertEqual(len(compile_routes(CARDS)), 8)
    def test_two_starts_per_button(self):
        starts = [c['beats'][0] for c in compile_routes(CARDS)]
        self.assertEqual([starts.count(i) for i in range(4)], [2, 2, 2, 2])
    def test_bad_symbol(self):
        with self.assertRaises(ValueError): compile_routes({'x': ('sun','spark','sun','peak','moon')})
    def test_unplayable_adjacent_repeat(self):
        with self.assertRaises(ValueError): compile_routes({'x': ('sun','sun','ripple','peak','sun')})
    def test_duplicate(self):
        with self.assertRaises(ValueError): compile_routes({'x': CARDS['echo'], 'y': CARDS['echo']})
    def test_distinguishable_handoff_prefixes(self):
        # Each opening call identifies one specific card at a live booth.
        a = ('sun','peak','ripple','spark','peak')
        b = ('sun','peak','ripple','peak','sun')
        with self.assertRaisesRegex(ValueError,'prefix'): compile_routes({'a':a,'b':b})
    def test_committed_data(self):
        data = (Path(__file__).resolve().parents[1] / 'src' / 'routes.js').read_bytes()
        self.assertNotIn(b'\r\n', data, 'Serve the same deck bytes on every platform')
        s = data.decode('utf-8')
        self.assertEqual(json.loads(s.split(' = ',1)[1].strip().removesuffix(';')),compile_routes(CARDS))

if __name__=='__main__': unittest.main()
