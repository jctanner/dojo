package main

import (
	"encoding/json"
)

func Restore(status, register, outputJSON string, vars map[string]any) (bool, error) {
	_ = json.Unmarshal
	return status == "completed", nil
}
