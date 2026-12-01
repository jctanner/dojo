def solve(data):
     merged={}
     for state in data:
         for replica,count in state.items(): merged[replica]=max(merged.get(replica,0),count)
     return {'components':merged,'total':sum(merged.values())}
