---
id: go-009
deck: golang
difficulty: 1
---

## Prompt
What does this print?

## Visual
```go
var n int
var s string
var p *int
var m map[string]int
fmt.Println(n, s == "", p == nil, m == nil, len(m))
```

## Answer
`0 true true true 0`. Every declared variable starts at its type's zero value (`0`, `""`, `nil`), so Go has no uninitialized variables. Reading a nil map is fine; only writing to one panics.
---
id: go-010
deck: golang
difficulty: 1
---

## Prompt
What's the idiomatic shape of this error check, and why does the `defer` come after it?

## Visual
```go
f, err := os.Open(path)
if err != nil {
    return nil, err
}
defer f.Close()
```

## Answer
Check `err` right after the call and return early, so the happy path stays unindented down the left edge. The `defer` waits until after the check because if `Open` failed, `f` is nil and there is nothing to close.
---
id: go-011
deck: golang
difficulty: 3
---

## Prompt
What does this print, and why is it surprising?

## Visual
```go
a := make([]int, 3, 10)
b := append(a, 4)
c := append(a, 5)
fmt.Println(b[3], c[3])
```

## Answer
`5 5`. `a` has spare capacity, so both appends write into the same backing array and `c` overwrites `b`'s element. `append` only copies when capacity runs out; assign the result back to the same variable, or cap the slice with `a[:3:3]` to force a copy.
---
id: go-012
deck: golang
difficulty: 2
---

## Prompt
What happens when this runs?

## Visual
```go
var counts map[string]int
counts["go"]++
```

## Answer
It panics: `assignment to entry in nil map`. A declared map is nil; reads return zero values, but writes need a real map from `make(map[string]int)` or a literal.
---
id: go-013
deck: golang
difficulty: 2
---

## Prompt
Why does this print `0`, and how do you fix it?

## Visual
```go
type Counter struct{ n int }

func (c Counter) Inc() { c.n++ }

c := Counter{}
c.Inc()
fmt.Println(c.n)
```

## Answer
A value receiver gets a copy, so `Inc` bumps the copy and throws it away. Use a pointer receiver, `func (c *Counter) Inc()`, whenever a method mutates the struct (or the struct is large), and keep a type's receivers consistent.
---
id: go-014
deck: golang
difficulty: 2
---

## Prompt
What does this print?

## Visual
```go
for i := 0; i < 3; i++ {
    defer fmt.Print(i, " ")
}
```

## Answer
`2 1 0`. Deferred calls run last-in, first-out when the function returns. Their arguments are evaluated when the `defer` statement runs, so each call keeps its own `i`.
---
id: go-015
deck: golang
difficulty: 2
---

## Prompt
`ID` never says it implements `Stringer`. Does this compile, and what prints?

## Visual
```go
type Stringer interface{ String() string }

type ID int

func (i ID) String() string { return fmt.Sprintf("#%d", int(i)) }

var s Stringer = ID(7)
fmt.Println(s)
```

## Answer
Yes, and it prints `#7`. Go interfaces are satisfied implicitly: any type with the right methods fits. That lets a package define a small interface for types it doesn't own.
---
id: go-016
deck: golang
difficulty: 3
---

## Prompt
What does this print, and why do the two checks disagree?

## Visual
```go
var ErrNotFound = errors.New("not found")

err := fmt.Errorf("load user 42: %w", ErrNotFound)
fmt.Println(err == ErrNotFound, errors.Is(err, ErrNotFound))
```

## Answer
`false true`. `%w` wraps the original error inside a new one: `==` compares only the outer error, while `errors.Is` walks the wrapped chain. Use `%v` instead when callers shouldn't depend on the inner error.
---
id: go-002
deck: golang
difficulty: 2
---

## Prompt
A goroutine is not a thread. What runs it instead, and what does that make it cheap?

## Visual
```go
go func() { fmt.Println("hi") }()
```

## Answer
The Go runtime scheduler multiplexes goroutines onto a pool of OS threads. A new goroutine starts with a ~2 KB stack that grows on demand, so spawning one costs a few hundred nanoseconds — you create thousands freely, unlike OS threads.
---
id: go-003
deck: golang
difficulty: 3
---

## Prompt
What's wrong with this producer/consumer, and how do you fix it?

## Visual
```go
ch := make(chan int) // unbuffered
ch <- 42             // blocks forever
```

## Answer
Sending on an unbuffered channel blocks until someone receives — with no receiver, the goroutine deadlocks. Fix: buffer the channel (`make(chan int, 1)`), or run the sender and receiver in separate goroutines.
---
id: go-001
deck: golang
difficulty: 1
---

## Prompt
What happens if you read from a **closed** channel?

## Visual
```go
ch := make(chan int, 1)
ch <- 42
close(ch)
fmt.Println(<-ch) // ?
```

## Answer
42 — draining a closed channel still returns buffered values. It only returns the zero value once the buffer is empty.
---
id: go-017
deck: golang
difficulty: 3
---

## Prompt
What do `chan<-` and `<-chan` mean in these signatures, and what do they buy you?

## Visual
```go
func produce(out chan<- int) {
    out <- 1
    close(out)
}

func consume(in <-chan int) {
    for v := range in {
        fmt.Println(v)
    }
}
```

## Answer
`chan<- int` is send-only and `<-chan int` is receive-only. A normal channel converts to either when passed in, and the compiler then rejects the wrong operation, such as receiving from `out` or closing `in`.
---
id: go-018
deck: golang
difficulty: 3
---

## Prompt
This prints 0, 1, 2. Then what happens?

## Visual
```go
ch := make(chan int)
go func() {
    for i := 0; i < 3; i++ {
        ch <- i
    }
}()
for v := range ch {
    fmt.Println(v)
}
```

## Answer
It deadlocks: `range` keeps waiting for a fourth value because nobody closes `ch`, and the runtime panics with "all goroutines are asleep". The sender should `close(ch)` when it's done (`defer close(ch)` in the goroutine), which ends the `range`.
---
id: go-005
deck: golang
difficulty: 4
---

## Prompt
Explain `select` in one sentence, then: what does this print?

## Visual
```go
a, b := make(chan int), make(chan int)
select {
case x := <-a: fmt.Println("a", x)
case b <- 1:   fmt.Println("sent")
default:       fmt.Println("nothing ready")
}
```

## Answer
`select` blocks until one of its channel operations can proceed, picking randomly if several are ready. Here both channels are empty and unbuffered, so no case is ready and it prints `nothing ready`.
---
id: go-004
deck: golang
difficulty: 3
---

## Prompt
Why must `wg.Add(1)` run before the `go` statement, not inside the goroutine?

## Visual
```go
var wg sync.WaitGroup
jobs := []string{"a", "b", "c"}
for _, j := range jobs {
    wg.Add(1)
    go func() {
        defer wg.Done()
        process(j)
    }()
}
wg.Wait()
```

## Answer
If `Add` ran inside the goroutine, `Wait` could find the counter at zero and return before that goroutine had even started. Calling `Add(1)` in the spawning loop, before `go`, guarantees the counter is up before anyone waits.
---
id: go-006
deck: golang
difficulty: 4
---

## Prompt
Fan-out / fan-in: what are the two channel patterns in this snippet doing?

## Visual
```go
// fan-out: N workers read one jobs channel
for i := 0; i < 3; i++ {
    go worker(jobs, results)
}

// fan-in: merge N channels into one
func merge(chs ...<-chan int) <-chan int {
    out := make(chan int)
    var wg sync.WaitGroup
    for _, ch := range chs {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for v := range ch {
                out <- v
            }
        }()
    }
    go func() { wg.Wait(); close(out) }()
    return out
}
```

## Answer
Fan-out: several workers receive from one channel, so the jobs spread across them. Fan-in: one goroutine per input copies values into a single output, and `out` is closed only after every input is drained, so the consumer's `range` ends cleanly.
---
id: go-019
deck: golang
difficulty: 4
---

## Prompt
How does this worker stop, and why does it check `ok`?

## Visual
```go
func worker(ctx context.Context, jobs <-chan int) error {
    for {
        select {
        case <-ctx.Done():
            return ctx.Err()
        case j, ok := <-jobs:
            if !ok {
                return nil
            }
            handle(j)
        }
    }
}
```

## Answer
It has two exits: the context is cancelled or times out (returning `context.Canceled` or `DeadlineExceeded`), or `jobs` is closed. Without the `ok` check, a closed channel hands back zero values forever and the loop spins.
---
id: go-007
deck: golang
difficulty: 5
---

## Prompt
What's the goroutine leak here, and what's the idiomatic fix?

## Visual
```go
func worker(jobs <-chan int) {
    for j := range jobs {
        heavy(j) // can be cancelled mid-job
    }
}

go worker(jobs) // caller may stop sending & walk away
```

## Answer
If the caller stops sending and never closes `jobs`, the worker blocks on `range` forever — a goroutine leak. Idiom: pass a `context.Context` and check `ctx.Done()` (or `select` on it alongside `jobs`), so cancellation propagates and the worker exits.
---
id: go-020
deck: golang
difficulty: 4
---

## Prompt
Why does this often print less than 1000, and how do you catch the bug?

## Visual
```go
count := 0
var wg sync.WaitGroup
for i := 0; i < 1000; i++ {
    wg.Add(1)
    go func() {
        defer wg.Done()
        count++
    }()
}
wg.Wait()
fmt.Println(count)
```

## Answer
`count++` is a read-modify-write, so goroutines overwrite each other's updates: a data race. Run with `go run -race` (or `go test -race`) and the race detector reports it. Fix it with a `sync.Mutex`, an `atomic.Int64`, or by sending results over a channel.
---
id: go-008
deck: golang
difficulty: 5
---

## Prompt
`sync.Mutex` vs a channel — when would you pick the mutex?

## Visual
```go
var mu sync.Mutex
var cache map[string]int

mu.Lock()
cache[k] = v
mu.Unlock()
```

## Answer
Reach for a mutex when many goroutines read and write shared state (a map, a struct) and nothing is being handed off. Channels shine for *passing* work and ownership between goroutines; mutexes shine for *guarding* shared state. The Go proverb "share memory by communicating" is a default, not a rule: a mutex around a map is often simpler and faster.
