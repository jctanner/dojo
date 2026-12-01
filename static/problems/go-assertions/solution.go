package main

func Text(params map[string]any, key string) (string, bool) {
	v, ok := params[key].(string)
	return v, ok
}
