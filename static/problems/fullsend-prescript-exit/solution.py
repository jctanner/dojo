def solve(data):
     if data['exit_code']==78: return 'skip'
     if data['exit_code']!=0 or not data['parse_ok']: return 'error'
     return 'skip' if data['skipped'] else 'proceed'
