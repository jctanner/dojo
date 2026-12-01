def solve(data):
     import bisect
     return [bisect.bisect_left(data['keys'],data['low']),bisect.bisect_right(data['keys'],data['high'])]
