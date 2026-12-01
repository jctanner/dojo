package main

type Step struct {
	Name string
	Done bool
}

func Pending(steps []Step) []string {
	out := []string{}
	for _, step := range steps {
		if !step.Done {
			out = append(out, step.Name)
		}
	}
	return out
}
