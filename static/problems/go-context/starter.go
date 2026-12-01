package main

import (
	"context"
)

func Await(ctx context.Context, input <-chan string) (string, error) {
	return <-input, nil
}
