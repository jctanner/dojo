def solve(data):
     return {channel:{key:data['values'][key] for key in data[channel] if key in data['values']} for channel in ['runner','sandbox']}
