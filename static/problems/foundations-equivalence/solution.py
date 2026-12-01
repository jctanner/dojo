def solve(data):
     r=set(map(tuple,data['pairs']))
     return {'reflexive':all((x,x) in r for x in data['domain']),
             'symmetric':all((b,a) in r for a,b in r),
             'transitive':all((a,d) in r for a,b in r for c,d in r if b==c)}
