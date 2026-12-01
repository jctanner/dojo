def solve(data):
     tokens=data['capacity']; previous=0; accepted=[]
     for now in data['times']:
         tokens=min(data['capacity'],tokens+(now-previous)*data['rate']); previous=now
         ok=tokens>=1; accepted.append(ok)
         if ok: tokens-=1
     return accepted
