package main

func Resolve(job, defaults, typeParams, stepParams map[string]any) map[string]any {
	out := map[string]any{}
	for _, layer := range []map[string]any{job, defaults, typeParams, stepParams} {
		for k, v := range layer {
			out[k] = v
		}
	}
	return out
}
