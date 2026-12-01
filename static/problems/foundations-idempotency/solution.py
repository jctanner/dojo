def solve(data):
     records={}; result=[]
     for key,payload in data:
         if key not in records: records[key]=payload; result.append('applied')
         else: result.append('replay' if records[key]==payload else 'conflict')
     return result
