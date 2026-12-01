def solve(data):
     tp=fp=fn=0
     for label,p in zip(data['labels'],data['probabilities']):
         predicted=p>=data['threshold']
         if predicted and label==1: tp+=1
         elif predicted: fp+=1
         elif label==1: fn+=1
     return {'tp':tp,'fp':fp,'fn':fn,'precision':tp/(tp+fp) if tp+fp else 0,'recall':tp/(tp+fn) if tp+fn else 0}
