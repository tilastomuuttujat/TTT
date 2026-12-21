import json
import shutil
import tempfile
import unittest
from pathlib import Path
import importlib.util
spec=importlib.util.spec_from_file_location('build', Path(__file__).resolve().parents[2]/'scripts/build-comparability.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class TestComparability(unittest.TestCase):
    def test_locked_pairs(self):
        r=m.build()
        self.assertEqual(r['stats']['records'],1820)
        self.assertEqual(r['stats']['pairs'],28)
        self.assertEqual(r['stats']['counts'],{'comparable':12,'convertible':1,'conditional':6,'not-comparable':8,'unreviewed':1})
        c=next(p['conversion'] for p in r['pairs'] if p['status']=='convertible')
        self.assertEqual(c['count'],51)
        self.assertLess(c['maxError'],c['tolerance'])
        self.assertEqual(c['baseYear'],1975)
        self.assertEqual(c['baseValue'],21.06)
        self.assertTrue(all(p['mode']=='identical-snapshot' for p in r['pairs'] if p['status']=='comparable'))
    def test_mutated_evidence_rejected(self):
        with tempfile.TemporaryDirectory() as t:
            d=Path(t);shutil.copytree(m.DATA,d,dirs_exist_ok=True)
            p=d/'vertailusaannot.json';r=json.loads(p.read_text());r['rebaseEvidence'][0]['v'][2]+=1
            p.write_text(json.dumps(r))
            with self.assertRaisesRegex(ValueError,'does not match registry'):m.build(d)
    def test_stale_pair_rejected(self):
        with tempfile.TemporaryDirectory() as t:
            d=Path(t);shutil.copytree(m.DATA,d,dirs_exist_ok=True)
            p=d/'vertailusaannot.json';r=json.loads(p.read_text());r['reviews'][0]['hashA']='wrong'
            p.write_text(json.dumps(r))
            with self.assertRaisesRegex(ValueError,'Stale pair evidence'):m.build(d)
if __name__=='__main__':unittest.main()
