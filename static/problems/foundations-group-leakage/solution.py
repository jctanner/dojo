def solve(data):
     return sorted(set(data['train_groups']) & set(data['test_groups']))
