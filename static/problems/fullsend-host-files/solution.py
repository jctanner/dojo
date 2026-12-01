def solve(data):
     result=[dict(x) for x in data['base']]; positions={x['dest']:i for i,x in enumerate(result)}
     for entry in data['child']:
         if entry['dest'] in positions: result[positions[entry['dest']]]=dict(entry)
         else: positions[entry['dest']]=len(result); result.append(dict(entry))
     return result
