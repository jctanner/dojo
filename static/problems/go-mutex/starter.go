package main

import (
	"sync"
)

type Counter struct {
	mu    sync.Mutex
	Value int
}

func (c *Counter) Add(pause func()) {
	old := c.Value
	pause()
	c.Value = old + 1
}
