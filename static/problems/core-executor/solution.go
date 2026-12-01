package main

import (
	"context"
	"fmt"
	"strings"
)

type Result struct {
	Output map[string]any
	Error  error
}
type TextJoin struct{}

func Decode(params map[string]any) ([]string, string, error) {
	raw, ok := params["items"].([]any)
	if !ok || raw == nil {
		return nil, "", fmt.Errorf("items must be a list of strings")
	}
	sep := " "
	if value, exists := params["separator"]; exists {
		var valid bool
		sep, valid = value.(string)
		if !valid {
			return nil, "", fmt.Errorf("separator must be a string")
		}
	}
	items := make([]string, len(raw))
	for i, value := range raw {
		text, ok := value.(string)
		if !ok {
			return nil, "", fmt.Errorf("items[%d] must be a string", i)
		}
		items[i] = text
	}
	return items, sep, nil
}

func (e *TextJoin) Execute(ctx context.Context, params map[string]any) (*Result, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	items, sep, err := Decode(params)
	if err != nil {
		return nil, err
	}
	return &Result{Output: map[string]any{"text": strings.Join(items, sep), "count": len(items)}}, nil
}
