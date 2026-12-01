def solve(data):
     x,h=data['x'],data['h']
     return ((x+h)**3-(x-h)**3)/(2*h)
