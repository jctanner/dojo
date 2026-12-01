c=course('computer-systems','How Computers Execute Programs',
 'Connect program behavior to memory, caches, virtual addresses, scheduling, and network costs.',[],
 [('Operating Systems: Three Easy Pieces','https://pages.cs.wisc.edu/~remzi/OSTEP/')])
m=module(c,'memory','Memory layout and locality',
 'Programs manipulate values, but hardware transfers and stores bytes. Sizes, alignment, and representation affect layout. A stack commonly holds function-call state with nested lifetimes; a heap supports allocations whose lifetimes are not tied to a single call. These are implementation concepts, not rules that every language places every local variable on a native stack.\n\nLocality has two forms: nearby addresses may be accessed together (spatial), and recently used data may be reused soon (temporal). A cache transfers blocks rather than individual source-level objects. Sequential access can exploit a fetched line; a large stride may touch a new line on every access.\n\nOur cache exercises use stated line and mapping rules. Real processors have several cache levels, prefetchers, replacement policies, coherence traffic, and hardware-specific details. Counting model misses is a way to form a hypothesis, not a measurement of the processor running your browser.')
exercise(c,m,'alignment','Lay Out Fields',
 'data is a list of fields [size,alignment] with size>=0 and alignment a positive power of two. Start offset 0, round each field start up to its alignment, then advance by size. Round final size to maximum alignment (1 for no fields). Return {offsets,size}. This is a specified layout model, not a universal ABI.',
 '''def solve(data):
     pos=0; offsets=[]; maximum=1
     for size,align in data:
         pos=((pos+align-1)//align)*align; offsets.append(pos)
         pos+=size; maximum=max(maximum,align)
     return {'offsets':offsets,'size':((pos+maximum-1)//maximum)*maximum}''',
 [('Padding',[[1,1],[4,4],[1,1]],{'offsets':[0,4,8],'size':12}),('Empty',[],{'offsets':[],'size':0}),('Reordered',[[4,4],[1,1],[1,1]],{'offsets':[0,4,5],'size':8}),('Already aligned',[[8,8],[8,8]],{'offsets':[0,8],'size':16})],
 ['Round upward, not to the nearest multiple.','Tail padding preserves alignment in an array of records.'])
exercise(c,m,'cache-lines','Count Distinct Memory Lines',
 'data contains nonnegative byte addresses and positive line_bytes. Return the number of distinct line numbers touched. Assume each access reads one byte and unlimited cache capacity.',
 '''def solve(data):
     return len({address//data['line_bytes'] for address in data['addresses']})''',
 [('Same line',{'addresses':[0,1,63,0],'line_bytes':64},1),('Boundary',{'addresses':[63,64,128],'line_bytes':64},3),('No accesses',{'addresses':[],'line_bytes':64},0),('One byte lines',{'addresses':[0,1,1],'line_bytes':1},2)],
 ['Integer division gives the line number.','This counts compulsory line touches, not all real cache misses.'])
m=module(c,'virtualization','Virtual addresses and process scheduling',
 'A process gets an address space that can differ from physical memory. With fixed-size pages, split an address into virtual page number and offset. A page table maps the page number to a frame while leaving the offset unchanged. Missing or protected mappings can fault. Real systems add permission checks, translation caches, multilevel tables, and demand paging.\n\nThreads in one process typically share its address space but have distinct execution state. Processes provide a stronger address-space separation, though shared memory is possible. A syscall requests a kernel service; it is not just another user-space function call.\n\nScheduling determines when runnable work executes. First-come-first-served is easy to model but can make short jobs wait behind long ones. Our nonpreemptive single-CPU model excludes I/O and context-switch overhead. It teaches waiting-time accounting, not how a modern OS chooses every timeslice.')
exercise(c,m,'page-table','Translate an Address',
 'data has address>=0, page_size>0, and table mapping string virtual page numbers to integer frame numbers. Return the physical byte address, or None if the page is unmapped. Ignore permissions in this model.',
 '''def solve(data):
     page,offset=divmod(data['address'],data['page_size'])
     frame=data['table'].get(str(page))
     return None if frame is None else frame*data['page_size']+offset''',
 [('Mapped offset',{'address':4100,'page_size':4096,'table':{'1':7}},28676),('Unmapped',{'address':4096,'page_size':4096,'table':{'0':2}},None),('Frame zero',{'address':15,'page_size':8,'table':{'1':0}},7),('Page boundary',{'address':16,'page_size':8,'table':{'2':3}},24)],
 ['Preserve the offset within the page.','Frame zero is a valid mapping.'])
exercise(c,m,'fcfs','Account for CPU Waiting',
 'data is jobs [arrival,duration], already ordered by nondecreasing arrival, with nonnegative arrival and duration. One CPU starts at time 0 and runs each job to completion in input order. Return each job’s waiting time before it starts.',
 '''def solve(data):
     clock=0; waits=[]
     for arrival,duration in data:
         start=max(clock,arrival); waits.append(start-arrival); clock=start+duration
     return waits''',
 [('Queue forms',[[0,5],[1,2],[2,1]],[0,4,5]),('Idle gap',[[3,1],[10,2]],[0,0]),('No jobs',[],[]),('Same arrival',[[0,0],[0,2],[0,1]],[0,0,2])],
 ['Advance past idle time when necessary.','Waiting time excludes the job’s own execution.'])
m=module(c,'io','Mapping conflicts and network cost',
 'A direct-mapped cache gives each memory block exactly one cache slot. Different blocks mapping to the same slot evict each other even if other slots are unused. Associativity changes this behavior, which is why total working-set size alone does not predict misses.\n\nFor a network transfer, distinguish latency from bandwidth. In a simple model, elapsed time is fixed round-trip overhead plus bytes divided by bytes per second. More bandwidth helps large transfers but cannot remove a fixed round trip. Connection establishment, congestion, retransmission, and application processing add costs absent from this model.\n\nWhen investigating a slow program, trace the critical path: CPU execution, scheduling waits, memory stalls, storage, network, or synchronization. Measure an appropriate baseline and change one hypothesis at a time. A faster arithmetic loop will not repair a workload dominated by waiting for a remote dependency.')
exercise(c,m,'direct-cache','Predict Conflict Misses',
 'data has blocks (nonnegative memory block IDs) and slots>0. Cache starts empty. Block b maps to slot b % slots and replaces its occupant on a miss. Return total misses.',
 '''def solve(data):
     cache={}; misses=0
     for block in data['blocks']:
         slot=block%data['slots']
         if cache.get(slot)!=block: misses+=1; cache[slot]=block
     return misses''',
 [('Conflict',{'blocks':[0,2,0,2],'slots':2},4),('Separate slots',{'blocks':[0,1,0,1],'slots':2},2),('Empty',{'blocks':[],'slots':1},0),('Block zero',{'blocks':[0,0],'slots':1},1)],
 ['Store block identity as well as slot number.','Occupied does not necessarily mean a hit.'])
exercise(c,m,'transfer','Separate Latency from Bandwidth',
 'data has bytes>=0, bytes_per_second>0, rtt_ms>=0, and nonnegative integer round_trips. Return idealized elapsed milliseconds: sequential round trips plus serialization time, with no overlap.',
 '''def solve(data):
     return data['round_trips']*data['rtt_ms']+1000*data['bytes']/data['bytes_per_second']''',
 [('Both terms',{'bytes':1000,'bytes_per_second':10000,'rtt_ms':20,'round_trips':2},140),('Empty payload',{'bytes':0,'bytes_per_second':100,'rtt_ms':5,'round_trips':1},5),('Serialization only',{'bytes':200,'bytes_per_second':100,'rtt_ms':0,'round_trips':0},2000)],
 ['Convert seconds to milliseconds.','Do not multiply payload time by the round-trip count.'])
challenge(c,'A service is slow despite low average CPU utilization. Propose a diagnostic plan covering scheduling, memory, and network waits. Predict how sequential and strided memory access differ, then specify a native experiment you could run on your own machine. The browser exercises are not native benchmark evidence.',
 ['State which resource is hypothesized to limit throughput or latency.','Distinguish virtual addresses, physical frames, and cache lines.','Include warm-up, repeated trials, and a workload size sweep.','Record hardware, runtime, and units with measurements.','Explain an observation that would falsify your first hypothesis.'])

c=course('concurrency-correctness','Concurrency and Correctness',
 'Find failure schedules and reason about locks, ordering, cancellation, and atomic operations.',['computer-systems','discrete-math'],
 [('Go: The Go Memory Model','https://go.dev/ref/mem'),('Operating Systems: Three Easy Pieces','https://pages.cs.wisc.edu/~remzi/OSTEP/')])
m=module(c,'interleaving','Interleavings and lost updates',
 'Concurrency means operations can overlap in time; parallelism means execution occurs simultaneously. Even one CPU can expose races through interleaving. Read-modify-write is several steps unless a synchronization mechanism makes it atomic. Two workers can read the same counter value and overwrite each other’s increments.\n\nCorrectness starts with an invariant, such as “the counter equals completed increments,” and an explicit operation boundary. A lock must protect the whole operation, not only individual reads and writes. Atomic primitives offer smaller indivisible operations, but a program using atomics can still violate a larger invariant.\n\nA trace model lets you construct a reproducible failure schedule. Real language memory models can permit behaviors beyond a simple sequential interleaving, so do not mistake a trace simulator for a complete model of unsynchronized native execution. Use language-specific synchronization guarantees.')
exercise(c,m,'lost-update','Replay a Lost Update',
 'data contains initial integer and events [worker,op], where op is read, inc, or write. Each worker reads the shared counter into a private register, inc adds 1 to its register, write copies it to shared memory. Registers are initialized before use. Return the final shared counter.',
 '''def solve(data):
     shared=data['initial']; registers={}
     for worker,op in data['events']:
         if op=='read': registers[worker]=shared
         elif op=='inc': registers[worker]+=1
         else: shared=registers[worker]
     return shared''',
 [('Lost increment',{'initial':0,'events':[['a','read'],['b','read'],['a','inc'],['b','inc'],['a','write'],['b','write']]},1),('Serialized',{'initial':0,'events':[['a','read'],['a','inc'],['a','write'],['b','read'],['b','inc'],['b','write']]},2),('No operations',{'initial':7,'events':[]},7)],
 ['Each worker has its own register.','A write replaces shared state; it does not add to it.'])
exercise(c,m,'cas','Use Compare-and-Swap',
 'data has initial and operations [expected,replacement] in execution order. Each atomic compare-and-swap succeeds iff shared equals expected, then stores replacement. Return {value,success}, with success a boolean list.',
 '''def solve(data):
     value=data['initial']; outcomes=[]
     for expected,replacement in data['operations']:
         ok=value==expected; outcomes.append(ok)
         if ok: value=replacement
     return {'value':value,'success':outcomes}''',
 [('Stale expected',{'initial':0,'operations':[[0,1],[0,2],[1,3]]},{'value':3,'success':[True,False,True]}),('Empty',{'initial':5,'operations':[]},{'value':5,'success':[]}),('ABA is invisible',{'initial':0,'operations':[[0,1],[1,0],[0,2]]},{'value':2,'success':[True,True,True]})],
 ['Compare against the current shared value.','Returning to the same value does not reveal intervening changes.'])
m=module(c,'ordering','Deadlock and happens-before',
 'A deadlock can occur when tasks hold resources while waiting in a cycle for resources held by others. For single-instance exclusive resources, a cycle in a wait-for graph identifies a deadlock in the stated model. Real systems may have timeouts, preemption, or multiple interchangeable resources that change the conclusion. A global lock acquisition order is one way to prevent circular wait.\n\nHappens-before is an ordering relation formed from program order and synchronization edges. Its transitive closure determines which events are ordered. Two events that have no ordering path are not necessarily simultaneous; the point is that the required ordering has not been established.\n\nMemory visibility follows a language’s guarantees, not merely wall-clock intuition. Sleeping “long enough” is not a synchronization proof. In Go, for example, reason from documented channel, mutex, and atomic synchronization rules rather than assuming every write becomes visible because some time passed.')
exercise(c,m,'deadlock','Find a Wait Cycle',
 'data is a list of directed [waiting_task,holder_task] integer edges. Return true if the wait-for graph contains any directed cycle. Assume one exclusive instance per resource, no timeouts, and no external release.',
 '''def solve(data):
     adj={}
     for a,b in data: adj.setdefault(a,[]).append(b)
     active=set(); done=set()
     def visit(node):
         if node in active: return True
         if node in done: return False
         active.add(node)
         for nxt in adj.get(node,[]):
             if visit(nxt): return True
         active.remove(node); done.add(node); return False
     return any(visit(n) for n in list(adj))''',
 [('Cycle',[[1,2],[2,3],[3,1]],True),('Diamond without cycle',[[1,2],[1,3],[2,4],[3,4]],False),('Self wait',[[1,1]],True),('Empty',[],False)],
 ['Distinguish the current DFS path from fully processed nodes.','Revisiting a completed node is not itself a cycle.'])
exercise(c,m,'happens-before','Follow Synchronization Edges',
 'data has directed edges between distinct event names, forming a DAG, plus before and after. Return true iff a nonempty directed path establishes before happens-before after. Edges include all stipulated program and synchronization order.',
 '''def solve(data):
     seen=set(); todo=[data['before']]
     while todo:
         node=todo.pop()
         for a,b in data['edges']:
             if a==node:
                 if b==data['after']: return True
                 if b not in seen: seen.add(b); todo.append(b)
     return False''',
 [('Transitive',{'edges':[['write','send'],['send','receive'],['receive','read']],'before':'write','after':'read'},True),('No synchronization',{'edges':[['write','send'],['receive','read']],'before':'write','after':'read'},False),('Reverse',{'edges':[['a','b']],'before':'b','after':'a'},False),('Not reflexive',{'edges':[],'before':'a','after':'a'},False)],
 ['Reachability is transitive ordering.','No path means no ordering guarantee in this model.'])
m=module(c,'lifecycle','Linearization points and task ownership',
 'A linearizable operation appears to take effect at one instant between its invocation and response, while respecting the real-time order of nonoverlapping calls. Merely returning plausible values is not enough. Our small register exercise deliberately uses nonoverlapping operations, where the only legal order is the observed one; overlapping histories require searching for a compatible sequential order.\n\nCancellation is a request, not proof that work stopped. A parent task owns the obligation to join or otherwise account for children and release resources. Structured concurrency keeps this ownership visible by tying children to a scope.\n\nIn a design review, distinguish safety (“nothing bad happens”) from liveness (“something good eventually happens”). A lock can preserve an invariant while starving a worker. A cancelled task can stop producing output while leaking resources. Tests need both outcome assertions and lifecycle assertions; sleeps are a fragile substitute for explicit synchronization.')
exercise(c,m,'register-history','Audit a Sequential Register History',
 'data has initial and operations [kind,value], kind read or write. Operations are nonoverlapping and already ordered. A read value is the observed result. Return the first invalid read index, or None. Writes always succeed.',
 '''def solve(data):
     value=data['initial']
     for i,(kind,observed) in enumerate(data['operations']):
         if kind=='write': value=observed
         elif observed!=value: return i
     return None''',
 [('Stale read',{'initial':0,'operations':[['write',1],['read',0]]},1),('Valid history',{'initial':0,'operations':[['read',0],['write',1],['read',1]]},None),('Initial mismatch',{'initial':5,'operations':[['read',0]]},0),('Empty',{'initial':0,'operations':[]},None)],
 ['A completed write must be visible to a later nonoverlapping read.','This restricted checker does not solve arbitrary overlapping histories.'])
exercise(c,m,'task-ownership','Cancellation Is Not Completion',
 'data is events [kind,task] with kind spawn, cancel, or join. Task IDs are unique per spawn, and cancel/join refer to spawned tasks. Return sorted task IDs not yet joined; cancel alone does not remove a task. Repeated cancel or join is allowed.',
 '''def solve(data):
     owned=set()
     for kind,task in data:
         if kind=='spawn': owned.add(task)
         elif kind=='join': owned.discard(task)
     return sorted(owned)''',
 [('Cancelled but unjoined',[['spawn','a'],['cancel','a']],['a']),('Joined cleanup',[['spawn','a'],['cancel','a'],['join','a']],[]),('Partial cleanup',[['spawn','b'],['spawn','a'],['join','b']],['a']),('Empty',[],[])],
 ['Track ownership, not whether a cancellation was requested.','A join discharges the modeled ownership obligation.'])
challenge(c,'Design a bounded worker pool for agent tool calls. Explain admission, cancellation, shutdown, shared counters, and ownership of in-flight work. Write a failure schedule that loses an update and one that deadlocks. Identify a linearization point for accepting a job.',
 ['State safety invariants and liveness goals separately.','Show the exact protected operation or atomic primitive.','Explain lock order and how shutdown wakes blocked tasks.','Require joining children after cancellation.','Name the language memory-model guarantees you rely on; do not use sleep as proof.'])

c=course('distributed-systems','Distributed Systems and Failure',
 'Reason about replicas, partitions, retries, durable effects, quorum limits, and stale leaders.',['concurrency-correctness','database-foundations'],
 [('Raft: consensus paper and teaching resources','https://raft.github.io/'),('AWS Builders Library: retries and backoff','https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/')])
m=module(c,'replicas','Replication and consistency contracts',
 'A distributed service communicates through messages that can be delayed, duplicated, or lost. A timeout means the caller did not observe a timely response; it does not establish that the server did nothing. Replication introduces a second question: which writes has each replica observed? A local read can be fast yet stale.\n\nConsistency is a contract about permitted observations. Linearizability respects real-time order of completed operations; eventual convergence alone makes no promise about how fresh a particular read is. A partition forces choices about which operations remain available under a desired consistency contract.\n\nFor a fixed replica set, read and write quorum sizes whose sum exceeds the replica count must intersect. Intersection is a set fact, not a complete consistency protocol: versions, concurrent writers, durable acknowledgment, repair, and membership changes still matter. Never turn the arithmetic exercise into a claim that any quorum implementation is linearizable.')
exercise(c,m,'quorum','Check Guaranteed Intersection',
 'data has n>=1 replicas and read,write quorum sizes each in [1,n]. Return whether every possible read quorum intersects every possible write quorum in this fixed membership.',
 '''def solve(data):
     return data['read']+data['write']>data['n']''',
 [('Majorities',{'n':5,'read':3,'write':3},True),('Just disjoint',{'n':4,'read':2,'write':2},False),('All writes',{'n':5,'read':1,'write':5},True),('Weak reads',{'n':5,'read':1,'write':3},False)],
 ['Ask whether disjoint sets of those sizes could fit.','Equality of the sum to n does not force overlap.'])
exercise(c,m,'replica-version','Read the Newest Version You Observed',
 'data is a nonempty list of replica responses {version,value}. Versions are nonnegative integers; equal versions always have equal values. Return the value at the greatest observed version. Uncontacted replicas may be newer.',
 '''def solve(data):
     return max(data,key=lambda r:r['version'])['value']''',
 [('Stale response first',[{'version':1,'value':'old'},{'version':3,'value':'new'},{'version':2,'value':'middle'}],'new'),('Tie',[{'version':2,'value':None},{'version':2,'value':None}],None),('Single stale observation',[{'version':0,'value':'initial'}],'initial')],
 ['Use version, not arrival order.','Newest observed is not necessarily globally newest.'])
m=module(c,'retry','Retries, idempotency, and budgets',
 'An idempotent operation can be repeated without adding a new effect. For a request ID, store a result or durable operation record so a retry can return the original outcome. The record and the protected effect must be coordinated; writing an idempotency record in memory after charging a card leaves a crash window. Reusing an ID for a different payload should be rejected.\n\nRetries consume time and capacity. Exponential backoff increases delay, a cap bounds it, jitter spreads clients, and an overall deadline limits total work. Our exercise computes an intentionally deterministic schedule without jitter so you can inspect boundary behavior. Production retries also need error classification and an attempt budget.\n\n“Exactly once” needs a boundary: once delivered, once processed, or once applied to a particular durable system? At-least-once delivery plus durable deduplication can produce one logical effect within a defined scope, but does not make arbitrary external effects atomic.')
exercise(c,m,'idempotency','Reject Conflicting Reuse',
 'data is requests [id,payload] with string values. Return one status per request: applied for a new ID, replay for the same ID and same payload, conflict for the same ID and different payload. Conflicts do not replace the original record. This model is in-memory only.',
 '''def solve(data):
     records={}; result=[]
     for key,payload in data:
         if key not in records: records[key]=payload; result.append('applied')
         else: result.append('replay' if records[key]==payload else 'conflict')
     return result''',
 [('Retry and conflict',[['a','charge5'],['a','charge5'],['a','charge7'],['a','charge5']],['applied','replay','conflict','replay']),('Different IDs',[['a','x'],['b','x']],['applied','applied']),('Empty',[],[])],
 ['Store payload identity as well as the ID.','A conflicting retry must not poison the original result.'])
exercise(c,m,'backoff','Fit Retries Inside a Deadline',
 'data has attempts>=0 (including initial attempt), base>0, cap>=base, deadline>=0, in one time unit. Attempt 0 starts at t=0 if 0<deadline. Before retry k>=1 wait min(cap,base*2^(k-1)). Attempts take zero time in this model. Return start times strictly less than deadline, up to attempts.',
 '''def solve(data):
     result=[]; t=0; delay=data['base']
     for i in range(data['attempts']):
         if t>=data['deadline']: break
         result.append(t)
         t+=delay; delay=min(data['cap'],delay*2)
     return result''',
 [('Capped schedule',{'attempts':6,'base':1,'cap':3,'deadline':8},[0,1,3,6]),('Exact deadline excluded',{'attempts':3,'base':2,'cap':8,'deadline':2},[0]),('No time',{'attempts':3,'base':1,'cap':2,'deadline':0},[]),('No attempts',{'attempts':0,'base':1,'cap':2,'deadline':10},[])],
 ['The deadline is exclusive.','This deterministic model omits execution duration and jitter; discuss both in the design review.'])
m=module(c,'leadership','Consensus, fencing, and convergent state',
 'Consensus protocols coordinate agreement despite failures under explicit assumptions. Raft organizes replicated logs around terms and a leader; a majority acknowledgment is meaningful only alongside its election, log-matching, and commit rules. Counting votes is not a replacement for implementing the protocol.\n\nA lease expiring does not physically stop an old holder. A paused process may wake up and issue a stale write. A fencing token is a monotonically increasing epoch attached to requests; the resource itself rejects epochs older than the greatest it has accepted. Enforcement at the protected resource is essential.\n\nSome state can merge without coordination. A grow-only counter stores a monotonic count per replica and merges componentwise maxima. Summing merged components gives the total. This works because each replica owns its component and increments only; decrements or reused replica identities violate the model. Test idempotence, commutativity, and associativity of merge rather than assuming them.')
exercise(c,m,'fencing','Reject a Stale Leader',
 'data is writes [epoch,value], epoch>=0. Start with highest=-1 and value=None. Accept epochs >= highest, update highest and value, reject smaller epochs. Return {accepted,value}. Equal epochs are allowed for sequential writes from one holder.',
 '''def solve(data):
     highest=-1; value=None; accepted=[]
     for epoch,new in data:
         ok=epoch>=highest; accepted.append(ok)
         if ok: highest=epoch; value=new
     return {'accepted':accepted,'value':value}''',
 [('Stale writer',[[2,'new'],[1,'stale'],[2,'next']],{'accepted':[True,False,True],'value':'next'}),('Increasing',[[0,'a'],[1,'b']],{'accepted':[True,True],'value':'b'}),('Empty',[],{'accepted':[],'value':None})],
 ['The storage resource checks the token.','A lease timeout by itself cannot stop a paused writer.'])
exercise(c,m,'gcounter','Merge Monotonic Replica State',
 'data is a list of dictionaries mapping replica IDs to nonnegative counts. Merge componentwise maximum, treating absent components as zero. Return {components,total}. Include every observed replica ID, even if its count is zero.',
 '''def solve(data):
     merged={}
     for state in data:
         for replica,count in state.items(): merged[replica]=max(merged.get(replica,0),count)
     return {'components':merged,'total':sum(merged.values())}''',
 [('Duplicate snapshots',[{'a':2},{'a':2,'b':3},{'a':1}],{'components':{'a':2,'b':3},'total':5}),('Empty',[],{'components':{},'total':0}),('Zero component',[{'a':0}],{'components':{'a':0},'total':0}),('Independent increments',[{'a':1},{'b':2},{'a':3}],{'components':{'a':3,'b':2},'total':5})],
 ['Adding snapshots double counts repeated information.','Only the final merged components are summed.'])
challenge(c,'Design durable execution of an agent job whose final step charges an external account. The caller may time out, workers may crash, messages may repeat, and an old leader may resume after a pause. State exactly which effects you can deduplicate and what the external API must support.',
 ['Walk through a crash before and after each durable boundary.','Define consistency and availability expectations during a partition.','Separate quorum intersection from a complete consensus protocol.','Put fencing enforcement at the protected resource.','Explain the scope and limitations of the phrase exactly once.'])
