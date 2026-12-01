def solve(data):
     return sorted((set(data['member']) & set(data['paid'])) - set(data['banned']))
