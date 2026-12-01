package main

type Size struct {
	Set   bool
	Bytes int64
}

func Limit(step, kind, file, engine Size, fallback int64) int64 {
	for _, s := range []Size{step, kind, file, engine} {
		if s.Set {
			return s.Bytes
		}
	}
	return fallback
}
