def solve(data):
     effective={}
     for layer in data:
         flat={}
         for block in [layer['top']]+layer['matching']:
             flat.update({k:v for k,v in block.items() if v!=''})
         effective.update(flat)
     return effective
