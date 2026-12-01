package main

type Result struct {
	Done   bool
	Output string
}

func (r *Result) Complete(output string) {
	r = &Result{Done: true, Output: output}
}
