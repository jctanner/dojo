package main

import (
	"encoding/json"
)

func Restore(status, register, outputJSON string, vars map[string]any) (bool, error) {
	if status != "completed" {
		return false, nil
	}
	if register != "" && outputJSON != "" {
		var output map[string]any
		if err := json.Unmarshal([]byte(outputJSON), &output); err != nil {
			return false, err
		}
		vars[register] = output
	}
	return true, nil
}
