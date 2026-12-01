package main

func WithResource(work func() error, release func()) error {
	err := work()
	if err != nil {
		return err
	}
	release()
	return nil
}
