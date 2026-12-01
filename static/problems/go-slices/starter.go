package main

type Step struct {
	Name string
	Done bool
}

func Pending(steps []Step) []string {
	return []string{}
}
