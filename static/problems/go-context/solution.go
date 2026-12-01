package main

import (
	"context"
)

func Await(ctx context.Context, input <-chan string) (string, error) {
	select {
	case <-ctx.Done():
		return "", ctx.Err()
	case v := <-input:
		return v, nil
	}
}
