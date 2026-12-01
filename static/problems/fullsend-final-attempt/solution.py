def solve(data):
     result={}
     for record in data:
         if record['available']: result[record['case']]=max(result.get(record['case'],0),record['attempt'])
     return result
