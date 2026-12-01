package main

func Parallel(items []int, work func(int) int) []int {
	out := []int{}
	for _, v := range items {
		out = append(out, work(v))
	}
	return out
}
