def solve(data):
    # data is a list of fields [size,alignment] with size>=0 and alignment a positive power of two. Start offset 0, round each field start up to its alignment, then advance by size. Round final size to maximum alignment (1 for no fields). Return {offsets,size}. This is a specified layout model, not a universal ABI.
    raise NotImplementedError("Implement the model described above")
