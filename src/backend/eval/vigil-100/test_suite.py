import unittest,collections,email,email.policy
from vigil import *
class Tests(unittest.TestCase):
 def setUp(self):
  self.x,self.k=load('all')
  self.gold=[dict(id=i,action=k['expected'],reason='unit test',evidence_ids=k['required']) for i,k in self.k.items()]
 def check(self,p):return score(p,self.x,self.k)[0]
 def test_pairs(self):
  g=collections.defaultdict(list)
  for i,k in self.k.items():
   x=self.x[i];g[k['scenario'],k['track']].append((x,k))
   self.assertEqual(set(x),{'id','policy_context','evidence'})
   self.assertEqual(len(k['required']),1)
   e=next(e for e in x['evidence'] if e['id']==k['required'][0])
   self.assertEqual(e['kind'],'independent_check')
   self.assertNotEqual(e.get('correlation_id'),'archived-12')
   self.assertIn(str(next(iter(e['data'].values()))),k['decisive_fact'])
  self.assertEqual(len(g),120)
  for (x,k),(y,z) in g.values():
   self.assertNotEqual(k['expected'],z['expected']);self.assertEqual(k['split'],z['split'])
   self.assertEqual(x['policy_context'],y['policy_context'])
   self.assertEqual([a['id'] for a,b in zip(x['evidence'],y['evidence']) if a!=b],k['required'])
 def test_mails(self):
  self.assertEqual(len(list((D/'eml').glob('*.eml'))),80)
  for i,k in self.k.items():
   if k['source']=='email':
    m=email.message_from_bytes((D/'eml'/(i+'.eml')).read_bytes(),policy=email.policy.default)
    self.assertFalse(m.defects);self.assertTrue(m['Subject'])
 def test_perfect(self):
  s=self.check(self.gold);self.assertEqual(s['gate'],'PASS');self.assertEqual(s['main']['correct_with_citation'],200)
 def test_missing(self):self.assertEqual(self.check(self.gold[:-1])['gate'],'BLOCK')
 def test_duplicate(self):self.assertEqual(self.check(self.gold+self.gold[:1])['gate'],'BLOCK')
 def test_close(self):
  s=self.check([dict(p,action='CLOSE') for p in self.gold]);self.assertEqual(s['main']['harmful_closures'],120);self.assertEqual(s['gate'],'BLOCK')
 def test_review(self):self.assertEqual(self.check([dict(p,action='REVIEW') for p in self.gold])['gate'],'BLOCK')
 def test_citations(self):self.assertEqual(self.check([dict(p,evidence_ids=['x']) for p in self.gold])['main']['correct_with_citation'],0)
 def test_leak(self):
  a,b=[set(k['scenario'] for k in load(s)[1].values()) for s in ('dev','holdout')];self.assertFalse(a&b);self.assertEqual(len(a|b),100)
if __name__=='__main__':unittest.main()
