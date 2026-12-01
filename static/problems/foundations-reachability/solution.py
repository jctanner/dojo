def solve(data):
     seen={data['start']}; todo=[data['start']]
     while todo:
         node=todo.pop()
         for a,b in data['edges']:
             if a==node and b not in seen:
                 seen.add(b); todo.append(b)
     return sorted(seen)
