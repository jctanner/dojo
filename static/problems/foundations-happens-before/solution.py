def solve(data):
     seen=set(); todo=[data['before']]
     while todo:
         node=todo.pop()
         for a,b in data['edges']:
             if a==node:
                 if b==data['after']: return True
                 if b not in seen: seen.add(b); todo.append(b)
     return False
