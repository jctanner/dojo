package main

func Dispatch(callbacks []func() error, report func(error)) {
	for _, callback := range callbacks {
		if err := callback(); err != nil {
			report(err)
			return
		}
	}
}
