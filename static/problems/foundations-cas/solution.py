def solve(data):
     value=data['initial']; outcomes=[]
     for expected,replacement in data['operations']:
         ok=value==expected; outcomes.append(ok)
         if ok: value=replacement
     return {'value':value,'success':outcomes}
