def solve(data):
    # data has capacity>=0, service>=0, and arrivals (nonnegative integer counts per tick). Initially queue=0. Each tick first admit up to remaining capacity, drop excess, then serve up to service. Return {remaining,dropped}. Capacity includes all admitted waiting work in this model.
    raise NotImplementedError("Implement the model described above")
