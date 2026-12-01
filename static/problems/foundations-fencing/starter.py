def solve(data):
    # data is writes [epoch,value], epoch>=0. Start with highest=-1 and value=None. Accept epochs >= highest, update highest and value, reject smaller epochs. Return {accepted,value}. Equal epochs are allowed for sequential writes from one holder.
    raise NotImplementedError("Implement the model described above")
