def solve(data):
     import math
     n=len(data); mean=sum(data)/n
     variance=sum((x-mean)**2 for x in data)/(n-1)
     margin=1.96*math.sqrt(variance/n)
     return [mean-margin,mean+margin]
