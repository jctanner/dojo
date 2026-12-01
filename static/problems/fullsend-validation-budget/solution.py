def solve(data):
     for i,valid in enumerate(data['valid'][:data['max_invocations']],1):
         if valid: return {'invocations':i,'validated':True,'post_allowed':True}
     return {'invocations':data['max_invocations'],'validated':False,'post_allowed':False}
