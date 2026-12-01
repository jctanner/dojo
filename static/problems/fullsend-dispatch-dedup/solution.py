def solve(data):
     return [name for name in data['matched'] if data['source']!='github' or name.lower() not in data['builtins']]
