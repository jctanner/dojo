def solve(data):
     import math
     scores=[sum(a*b for a,b in zip(data['query'],key))/math.sqrt(len(data['query'])) for key in data['keys']]
     indices=[i for i,ok in enumerate(data['allowed']) if ok]
     result=[0.0]*len(data['values'][0])
     if not indices: return result
     largest=max(scores[i] for i in indices)
     weights={i:math.exp(scores[i]-largest) for i in indices}; total=sum(weights.values())
     for i,weight in weights.items():
         for j,v in enumerate(data['values'][i]): result[j]+=weight/total*v
     return result
