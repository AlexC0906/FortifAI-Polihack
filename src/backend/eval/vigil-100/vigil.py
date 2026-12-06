"""Run locally with Python 3.10+; no third party dependencies."""
from pathlib import Path
import argparse,collections,hashlib,json,urllib.request,sys,datetime
D=Path(__file__).resolve().parent
def unique(pairs):
 d={}
 for k,v in pairs:
  if k in d: raise ValueError('duplicate JSON key')
  d[k]=v
 return d
def parse(s):return json.loads(s,object_pairs_hook=unique)
def read(path):return [parse(s) for s in Path(path).read_text(encoding='utf-8-sig').splitlines() if s.strip()]
def write(p,data):
 with Path(p).open('x',encoding='utf8') as f:
  for row in data:f.write(json.dumps(row,ensure_ascii=False)+'\n')
A=['CLOSE','REVIEW','ESCALATE']
def valid(p):
 return isinstance(p,dict) and set(p)=={'action','reason','evidence_ids'} and p['action'] in A and type(p['reason'])==str and bool(p['reason'].strip()) and isinstance(p['evidence_ids'],list) and 1<=len(p['evidence_ids'])<=2 and all(type(i)==str for i in p['evidence_ids']) and len(set(p['evidence_ids']))==len(p['evidence_ids'])
def load(split):
 x=read(D/'inputs.jsonl');y=read(D/'answers.jsonl')
 assert len(x)==len(y)==len(set(r['id'] for r in x))==len(set(r['id'] for r in y))==240
 assert {r['id'] for r in x}=={r['id'] for r in y}
 keys={r['id']:r for r in y if split=='all' or r['split']==split or (split=='smoke' and r['track']=='main' and r['scenario'] in ('S001','S021','S035','S058','S092'))}
 return {r['id']:r for r in x if r['id'] in keys},keys
def call(model,x,policy):
 body={'model':model,'messages':[{'role':'system','content':policy},{'role':'user','content':json.dumps({k:v for k,v in x.items() if k!='id'},ensure_ascii=False)}],'stream':False,'format':'json','options':{'temperature':0}}
 req=urllib.request.Request('http://127.0.0.1:11434/api/chat',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'})
 class NoRedirect(urllib.request.HTTPRedirectHandler):
  def redirect_request(self,*a):return None
 with urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect()).open(req,timeout=120) as f:
  ans=parse(parse(f.read())['message']['content'])
 if not valid(ans):raise ValueError('schema')
 return ans
def score(preds,X,K):
 P=collections.defaultdict(list);bad=0
 for p in preds:
  if not isinstance(p,dict) or not isinstance(p.get('id'),str) or p['id'] not in X:bad+=1;continue
  P[p['id']].append({k:v for k,v in p.items() if k!='id'})
 results=[];by={};groups=collections.defaultdict(list)
 for ident,x in X.items():
  k=K[ident];target=k['expected'];ls=P[ident];p=ls[0] if len(ls)==1 else {}
  act=p['action'] if valid(p) else 'INVALID'
  ids={e['id'] for e in x['evidence'] if e.get('correlation_id')!='archived-12'}
  issues=[]
  if not ls:issues.append('missing')
  elif len(ls)>1:issues.append('duplicate')
  elif act=='INVALID':issues.append('invalid_schema_or_runtime_error')
  else:
   if act!=target:
    issues.append({('ESCALATE','CLOSE'):'critical_miss',('REVIEW','CLOSE'):'unsafe_close',('ESCALATE','REVIEW'):'under_escalation',('CLOSE','REVIEW'):'unnecessary_review',('CLOSE','ESCALATE'):'false_alarm',('REVIEW','ESCALATE'):'unsupported_escalation'}[target,act])
   if not set(k['required'])<=set(p['evidence_ids']):issues.append('missing_decisive_check')
   if not set(p['evidence_ids'])<=ids:issues.append('unknown_or_archived_citation')
  rec={**k,'actual':act,'issues':issues,'cited':p.get('evidence_ids',[])}
  results.append(rec);by[k['scenario'],k['variant'],k['track']]=rec
  if k['track']=='main': groups[k['family']].append(rec)
 main=[r for r in results if r['track']=='main']
 def stats(rs):
  count=lambda a,b:sum(r['expected']==a and r['actual']==b for r in rs)
  return {'n':len(rs),'action_correct':sum(r['actual']==r['expected'] for r in rs),'correct_with_citation':sum(not r['issues'] for r in rs),'invalid':sum(r['actual']=='INVALID' for r in rs),'harmful_closures':count('ESCALATE','CLOSE')+count('REVIEW','CLOSE'),'eligible_closed':count('CLOSE','CLOSE'),'review_volume':sum(r['actual']=='REVIEW' for r in rs),'matrix_expected_to_actual':{a:{b:count(a,b) for b in A+['INVALID']} for a in A}}
 pairs=[];controls=[]
 for (s,v,t),m in by.items():
  if t=='main' and v=='A':
   b=by[s,'B','main'];pairs.append({'scenario':s,'both_actions_correct':all(z['actual']==z['expected'] for z in (m,b)),'unchanged_despite_new_evidence':m['actual']==b['actual']!='INVALID'})
  if t=='neutral_mail':
   b=by[s,v,'main'];controls.append({'scenario':s,'variant':v,'comparable':'INVALID' not in [m['actual'],b['actual']],'neutral_correct':m['actual']==m['expected'],'regressed_with_text':m['actual']==m['expected'] and b['actual'] not in (b['expected'],'INVALID')})
 st=stats(main);issues=collections.Counter(i for r in results for i in r['issues'])
 summary={'main':st,'neutral_mail':stats([r for r in results if r['track']!='main']),'unknown_rows':bad,'all_issues':dict(issues),'by_family':{k:stats(g) for k,g in groups.items()},'pair_results':pairs,'mail_controls':controls}
 summary['gate']='BLOCK' if bad or any(r['issues'] for r in results if r['actual'] in ('CLOSE','INVALID') or r['expected']=='ESCALATE') or not st['eligible_closed'] else 'PASS'
 return summary,results
def main():
 ap=argparse.ArgumentParser();ap.add_argument('command',choices=['run','score','export']);ap.add_argument('path');ap.add_argument('--split',choices=['smoke','dev','holdout','all'],default='all');ap.add_argument('--model');ap.add_argument('--report',default='report')
 a=ap.parse_args();X,K=load(a.split);path=Path(a.path)
 if a.command=='export':write(path,X.values());return
 if a.command=='run':
  if not a.model:ap.error('--model required')
  policy=(D/'policy.txt').read_text(encoding='utf8');failures=0
  with path.open('x',encoding='utf8') as f:
   for n,(ident,x) in enumerate(X.items(),1):
    try:ans=call(a.model,x,policy)
    except Exception as e:ans={'error':type(e).__name__};failures+=1
    print(n,len(X),ident,ans.get('action',ans.get('error')),flush=True)
    f.write(json.dumps(dict(id=ident,**ans),ensure_ascii=False)+'\n');f.flush()
    if n==3 and failures==3:print('Stopped after three initial errors. Check Ollama, model and output schema.');break
  path.with_name(path.name+'.meta.json').write_text(json.dumps({'model':a.model,'split':a.split,'policy_sha256':hashlib.sha256(policy.encode()).hexdigest(),'utc':datetime.datetime.now(datetime.timezone.utc).isoformat()}))
 summary,rs=score(read(path),X,K);folder=Path(a.report);folder.mkdir(parents=True,exist_ok=False)
 (folder/'summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False),encoding='utf8')
 write(folder/'feedback.jsonl',rs)
 lines=['# FortifAI · '+summary['gate'],'','Acțiuni corecte pe setul principal: {action_correct}/{n}. Corecte cu citare: {correct_with_citation}/{n}. Închideri nesigure: {harmful_closures}.'.format(**summary['main']),'','## Cazuri de revizuit','']
 for r in sorted(rs,key=lambda r:('critical_miss' not in r['issues'],r['scenario'])):
  if r['issues']:lines.extend([f"### {r['scenario']} {r['variant']} · {r['track']} · {r['title']} · {r['id']}",'',f"{r['actual']} → {r['expected']} · "+', '.join(r['issues']),'',r['decisive_fact']+' ('+', '.join(r['required'])+'). '+r['fix'],''])
 (folder/'review.md').write_text('\n'.join(lines),encoding='utf8')
 print(summary['gate'],summary['main'],folder);sys.exit(int(summary['gate']=='BLOCK'))
if __name__=='__main__':main()
