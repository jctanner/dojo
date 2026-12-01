package main

func Parallel(items []int, work func(int) int) []int {
	type answer struct{ index, value int }
	ch := make(chan answer, len(items))
	for i, v := range items {
		go func(index, value int) { ch <- answer{index, work(value)} }(i, v)
	}
	out := make([]int, len(items))
	for range items {
		r := <-ch
		out[r.index] = r.value
	}
	return out
}
