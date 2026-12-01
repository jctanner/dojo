def solve(data):
     value=data['initial']
     for i,(kind,observed) in enumerate(data['operations']):
         if kind=='write': value=observed
         elif observed!=value: return i
     return None
