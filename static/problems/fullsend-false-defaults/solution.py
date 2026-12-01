def solve(data):
     return {key:data.get(key,True) for key in ['closes_issue','inject_issue_scope']}
