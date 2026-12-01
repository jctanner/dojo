def solve(data):
     adj={}
     for a,b in data: adj.setdefault(a,[]).append(b)
     active=set(); done=set()
     def visit(node):
         if node in active: return True
         if node in done: return False
         active.add(node)
         for nxt in adj.get(node,[]):
             if visit(nxt): return True
         active.remove(node); done.add(node); return False
     return any(visit(n) for n in list(adj))
