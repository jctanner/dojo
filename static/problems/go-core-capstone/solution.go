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
	if err := ctx.Err(); err != nil {
		return "", err
	}
	out, err := executor.Execute(ctx)
	if err != nil {
		return "", fmt.Errorf("step %s: %w", name, err)
	}
	if err = store.Save(ctx, name, out); err != nil {
		return "", err
	}
	return out, nil
}
