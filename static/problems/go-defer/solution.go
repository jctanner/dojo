package main

func WithResource(work func() error, release func()) error {
	defer release()
	return work()
}
