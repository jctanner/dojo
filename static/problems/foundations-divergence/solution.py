def solve(data):
     return [len(set(data['outcomes'][i:i+data['group_size']])) for i in range(0,len(data['outcomes']),data['group_size'])]
