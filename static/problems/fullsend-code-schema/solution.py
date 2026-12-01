def solve(data):
     import re
     if not isinstance(data,dict) or set(data)-{'target_branch','pr_body','no_pr_reason','closes_issue','inject_issue_scope'}: return False
     branch=data.get('target_branch')
     if not isinstance(branch,str) or re.search(r'^[a-zA-Z0-9._/-]+$',branch) is None: return False
     for key,minimum,maximum in [('pr_body',0,60000),('no_pr_reason',1,4000)]:
         if key in data and (not isinstance(data[key],str) or not minimum<=len(data[key])<=maximum): return False
     return all(key not in data or type(data[key]) is bool for key in ['closes_issue','inject_issue_scope'])
