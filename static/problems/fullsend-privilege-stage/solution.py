def solve(data):
     stage='runtime' if data['stage']=='validation_loop' else data['stage']
     return data['levels'].get(stage,'').strip() or data['levels'].get('default','').strip() or 'write'
