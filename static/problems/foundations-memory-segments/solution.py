def solve(data):
     segments=set()
     for address in data['addresses']:
         segments.update(range(address//data['segment'],(address+data['width']-1)//data['segment']+1))
     return len(segments)
