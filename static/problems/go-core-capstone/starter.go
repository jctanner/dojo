package main

import (
	"context"
	"fmt"
)

type Executor interface {
	Execute(context.Context) (string, error)
}
type Store interface {
	Save(context.Context, string, string) error
}

func RunStep(ctx context.Context, name string, executor Executor, store Store) (string, error) {
	_ = fmt.Sprintf
	return executor.Execute(ctx)
}
