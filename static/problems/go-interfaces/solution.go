package main

type Executor interface{ Execute(string) (string, error) }

func Run(executor Executor, input string) (string, error) {
	return executor.Execute(input)
}
