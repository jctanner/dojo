def solve(data):
     return all(key in data['current_versions'] and data['current_versions'][key]==version for key,version in data['read_versions'].items())
