def solve(data):
     from collections import deque
     adj={}
     for a,b in data['edges']: adj.setdefault(a,[]).append(b)
     q=deque([(data['start'],0)]); seen={data['start']}
     while q:
         node,d=q.popleft()
         if node==data['goal']: return d
         for nxt in adj.get(node,[]):
             if nxt not in seen: seen.add(nxt); q.append((nxt,d+1))
     return -1
