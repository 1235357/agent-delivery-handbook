from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from check_fragments import audit


class StaticLinks(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.page = self.root / "index.html"

    def check(self, markup):
        self.page.write_text(markup, encoding="utf8")
        return audit({"/": self.root})[2]

    def test_missing_resources(self):
        self.assertEqual(len(self.check('<a href="missing.html">x</a><img src="bad.svg">'
                                        '<script src="bad.js"></script><link rel="stylesheet" href="bad.css">')), 4)

    def test_named_anchors(self):
        self.assertFalse(self.check('<a href="#a%20b">go</a><a id="a b" name="a b">x</a>'))
        self.assertEqual(len(self.check('<a href="#a">x</a><p id="a"></p><p id="a"></p>')), 1)

    def test_moved_section(self):
        (self.root / "evidence.html").write_text('<section id="example"></section>')
        self.assertTrue(self.check('<a href="index.html#example">old</a>'))
        self.assertFalse(self.check('<a href="evidence.html#example">new</a>'))
