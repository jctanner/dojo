package main

import (
	"encoding/json"
)

type Step struct {
	Name     string `json:"step_name"`
	Attempts int    `json:"max_attempts"`
}

func Decode(data []byte) (Step, error) {
	return Step{}, nil
}
