package main

type Result struct {
	Output map[string]any
	Error  error
}

func Finish(result *Result, execErr error, checkOutput func(map[string]any) error) (map[string]any, error) {
	var output map[string]any
	if result != nil {
		output = result.Output
	}
	if execErr != nil {
		return output, execErr
	}
	return output, checkOutput(output)
}
