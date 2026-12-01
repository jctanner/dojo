//go:build js && wasm

package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"go/ast"
	"go/format"
	"go/parser"
	"go/token"
	"reflect"
	"syscall/js"

	"context"
	"errors"
	"github.com/traefik/yaegi/interp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type test struct {
	Name string `json:"name"`
	Code string `json:"code"`
}
type payload struct {
	Source string `json:"source"`
	Tests  []test `json:"tests"`
}
type limited struct{ bytes.Buffer }

func (w *limited) Write(p []byte) (int, error) {
	n := len(p)
	if left := 6000 - w.Len(); left > 0 {
		if len(p) > left {
			p = p[:left]
		}
		w.Buffer.Write(p)
	}
	return n, nil
}

// Merge fixture and exercise imports once: Yaegi Eval shares an import scope.
func program(source, check string) (string, error) {
	fset := token.NewFileSet()
	declarations := []ast.Decl{}
	imports := []ast.Spec{}
	seen := map[string]bool{}
	for index, text := range []string{source, check} {
		file, err := parser.ParseFile(fset, fmt.Sprintf("file%d.go", index), text, 0)
		if err != nil {
			return "", err
		}
		if file.Name.Name != "main" {
			return "", fmt.Errorf("use package main")
		}
		for _, decl := range file.Decls {
			group, ok := decl.(*ast.GenDecl)
			if ok && group.Tok == token.IMPORT {
				for _, spec := range group.Specs {
					imp := spec.(*ast.ImportSpec)
					key := imp.Path.Value
					if imp.Name != nil {
						key = imp.Name.Name + key
					}
					if !seen[key] {
						seen[key] = true
						imports = append(imports, spec)
					}
				}
			} else {
				declarations = append(declarations, decl)
			}
		}
	}
	if len(imports) > 0 {
		declarations = append([]ast.Decl{&ast.GenDecl{Tok: token.IMPORT, Specs: imports, Lparen: 1}}, declarations...)
	}
	var out bytes.Buffer
	err := format.Node(&out, fset, &ast.File{Name: ast.NewIdent("main"), Decls: declarations})
	return out.String(), err
}

func grade(p payload) map[string]interface{} {
	results := []interface{}{}
	overall := "Accepted"
	symbols := interp.Exports{
		"fmt/fmt":            {"Sprintf": reflect.ValueOf(fmt.Sprintf), "Errorf": reflect.ValueOf(fmt.Errorf)},
		"strings/strings":    {"TrimSpace": reflect.ValueOf(strings.TrimSpace), "Contains": reflect.ValueOf(strings.Contains), "Join": reflect.ValueOf(strings.Join)},
		"errors/errors":      {"New": reflect.ValueOf(errors.New), "Is": reflect.ValueOf(errors.Is)},
		"context/context":    {"Context": reflect.ValueOf((*context.Context)(nil)), "Background": reflect.ValueOf(context.Background), "WithCancel": reflect.ValueOf(context.WithCancel), "WithTimeout": reflect.ValueOf(context.WithTimeout), "Canceled": reflect.ValueOf(context.Canceled), "DeadlineExceeded": reflect.ValueOf(context.DeadlineExceeded)},
		"encoding/json/json": {"Marshal": reflect.ValueOf(json.Marshal), "Unmarshal": reflect.ValueOf(json.Unmarshal)},
		"sync/sync":          {"Mutex": reflect.ValueOf((*sync.Mutex)(nil)), "WaitGroup": reflect.ValueOf((*sync.WaitGroup)(nil))},
		"sort/sort":          {"Strings": reflect.ValueOf(sort.Strings)},
		"strconv/strconv":    {"Itoa": reflect.ValueOf(strconv.Itoa), "Atoi": reflect.ValueOf(strconv.Atoi)},
		"time/time":          {"Duration": reflect.ValueOf((*time.Duration)(nil)), "Millisecond": reflect.ValueOf(time.Millisecond), "Second": reflect.ValueOf(time.Second), "After": reflect.ValueOf(time.After)},
		"reflect/reflect":    {"DeepEqual": reflect.ValueOf(reflect.DeepEqual)},
	}
	// Allow only these standard packages; no filesystem, process, network, or JS exports.
	for _, t := range p.Tests {
		output := &limited{}
		verdict := "Accepted"
		detail := ""
		func() {
			defer func() {
				if r := recover(); r != nil {
					verdict = "Runtime Error"
					detail = fmt.Sprint(r)
				}
			}()
			i := interp.New(interp.Options{Stdout: output, Stderr: output, Unrestricted: false})
			if err := i.Use(symbols); err != nil {
				panic(err)
			}
			code, err := program(p.Source, t.Code)
			if err != nil {
				verdict = "Compile Error"
				detail = err.Error()
				return
			}
			if _, err = i.Eval(code); err != nil {
				verdict = "Compile Error"
				detail = err.Error()
				return
			}
			v, err := i.Eval("main.Check()")
			if err != nil {
				verdict = "Runtime Error"
				detail = err.Error()
				return
			}
			if v.IsValid() && v.Kind() == reflect.String && v.String() != "" {
				verdict = "Wrong Answer"
				detail = v.String()
			}
		}()
		if len(detail) > 1500 {
			detail = detail[:1500]
		}
		if verdict != "Accepted" && overall == "Accepted" {
			overall = verdict
		}
		results = append(results, map[string]interface{}{"name": t.Name, "verdict": verdict, "detail": detail, "run": map[string]interface{}{"kind": "go", "ok": verdict == "Accepted", "stdout": output.String(), "stats": map[string]int{"wallClock": 0, "agents": 0, "tokens": 0, "peakConcurrency": 0, "agentTime": 0}, "trace": map[string]interface{}{"agents": []int{}, "logs": []int{}, "phases": []int{}, "warnings": []int{}}}})
	}
	return map[string]interface{}{"verdict": overall, "results": results}
}
func main() {
	var p payload
	if err := json.Unmarshal([]byte(js.Global().Get("dojoPayload").String()), &p); err != nil {
		panic(err)
	}
	result, err := json.Marshal(grade(p))
	if err != nil {
		panic(err)
	}
	js.Global().Call("postMessage", map[string]interface{}{"resultJSON": string(result)})
}
