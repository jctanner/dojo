package main

func Workers(requested int) int {
	if requested > 0 {
		return requested
	}
	return 4
}
