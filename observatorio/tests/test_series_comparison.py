import importlib.util
import json
import shutil
import tempfile
import unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('build',Path(__file__).resolve().parents[2]/'scripts/build-series-comparison.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class SeriesTest(unittest.TestCase):
    def test_locked_sources(self):
        r=m.build()
        self.assertEqual(r['stats']['series'],1057)
        self.assertEqual(r['stats']['numericValues'],44587)
        self.assertEqual(r['stats']['missingSlots'],1601)
        self.assertEqual(r['stats']['availablePairs'],27)
        self.assertEqual(len(r['files']),3)
    def test_source_change_denied(self):
        with tempfile.TemporaryDirectory() as t:
            d=Path(t);shutil.copytree(m.DATA,d,dirs_exist_ok=True)
            p=d/'aikasarjat/ttt-turso.json';r=json.loads(p.read_text());r['series'][0]['values'][0]+=1
            p.write_text(json.dumps(r))
            with self.assertRaisesRegex(ValueError,'Source snapshot differs'):m.build(d)
if __name__=='__main__':unittest.main()
