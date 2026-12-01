package main

type Result struct {
	Output map[string]any
	Error  error
}

func Finish(result *Result, execErr error, checkOutput func(map[string]any) error) (map[string]any, error) {
	if result == nil {
		return nil, execErr
	}
	return result.Output, result.Error
}
