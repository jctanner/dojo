def solve(data):
     import re
     outputs={}
     for line in data.split('\n'):
         line=line.strip(' \t\r\v\f')
         if not line or line.startswith('#'): continue
         if re.match(r'^[A-Za-z_][A-Za-z0-9_-]*<<',line) or '=' not in line: return {'status':'error'}
         key,value=line.split('=',1); key=key.strip(' \t\r\v\f'); value=value.strip(' \t\r\v\f')
         if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_-]*',key): return {'status':'error'}
         if key.lower() in ['skipped','reason'] and key!=key.lower(): return {'status':'error'}
         if any(ord(c)<32 or ord(c)==127 for c in value): return {'status':'error'}
         outputs[key]=value
     if 'skipped' in outputs and outputs['skipped'] not in ['true','false']: return {'status':'error'}
     return {'status':'ok','skipped':outputs.get('skipped')=='true','reason':outputs.get('reason',''),'outputs':outputs}
