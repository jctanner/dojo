c=course('database-foundations','Databases from First Principles',
 'Understand indexes, query costs, snapshots, transactions, and crash recovery.',['algorithms-foundations','computer-systems'],
 [('PostgreSQL: Transaction isolation','https://www.postgresql.org/docs/current/transaction-iso.html'),('SQLite: Atomic commit','https://www.sqlite.org/atomiccommit.html')])
m=module(c,'indexes','Indexes and query cost',
 'An index is an auxiliary access structure that trades storage and write work for faster access to selected rows. A sorted index supports ranges; a hash index targets equality lookups. A B-tree family structure keeps a search path short by giving each node many children. The exact layout and guarantees depend on the database implementation.\n\nAn index does not make every query cheap. If most rows match, fetching them through an index may cost more than scanning contiguous pages. A covering index can avoid some table reads, while stale statistics can lead a planner to estimate selectivity poorly.\n\nOur exercises deliberately provide a small cost model. Use it to compare alternatives and explain assumptions, not to predict a real database’s plan from one formula. In a real investigation, inspect a query plan, row estimates versus actual counts, and the effect of warm caches and concurrent workloads.')
exercise(c,m,'index-range','Find a Range in an Index',
 'data contains sorted numeric keys, low, and high with low<=high. Return [start,end] indices for keys in the inclusive value range [low,high], expressed as a half-open slice. Duplicates must all be included.',
 '''def solve(data):
     import bisect
     return [bisect.bisect_left(data['keys'],data['low']),bisect.bisect_right(data['keys'],data['high'])]''',
 [('Duplicates at boundaries',{'keys':[1,2,2,3,4],'low':2,'high':3},[1,4]),('No matches',{'keys':[1,4],'low':2,'high':3},[1,1]),('Empty',{'keys':[],'low':0,'high':1},[0,0]),('All rows',{'keys':[1,2],'low':0,'high':5},[0,2])],
 ['The upper value boundary is inclusive but the slice end is exclusive.','Use different binary-search variants at the two boundaries.'])
exercise(c,m,'query-plan','Choose Under a Stated Cost Model',
 'data has nonnegative scan_pages, height, matches, and fetch_cost. Model scan cost as scan_pages, index cost as height+matches*fetch_cost. Return scan on ties or lower scan cost, otherwise index. These arbitrary cost units are not milliseconds.',
 '''def solve(data):
     return 'scan' if data['scan_pages']<=data['height']+data['matches']*data['fetch_cost'] else 'index' ''',
 [('Selective',{'scan_pages':100,'height':3,'matches':2,'fetch_cost':4},'index'),('Many matches',{'scan_pages':100,'height':3,'matches':50,'fetch_cost':4},'scan'),('Tie',{'scan_pages':3,'height':3,'matches':0,'fetch_cost':4},'scan'),('Covering model',{'scan_pages':100,'height':3,'matches':50,'fetch_cost':0},'index')],
 ['Include the lookup cost before fetching rows.','An index can lose when the result set is large.'])
m=module(c,'transactions','Snapshots, serializability, and invariants',
 'A transaction groups work under a database’s documented guarantees. Atomicity means its effects commit together or not at all within that boundary. Isolation constrains interference among concurrent transactions. Serializability means the outcome is equivalent to some serial execution; it does not mean the implementation literally runs one transaction at a time.\n\nMultiversion concurrency control retains versions so readers can observe an appropriate snapshot. Our snapshot model uses simple committed timestamps; actual visibility rules also involve transaction identity and database-specific semantics. A stable snapshot does not by itself prevent write skew across different rows.\n\nConsider two on-call engineers. Each transaction sees both on call and removes a different engineer. Each individually preserves “at least one remains” against its snapshot, but both commits together violate it. Use a constraint, appropriate locking, or serializable execution with retries as supported by the database. Check the actual isolation contract rather than inferring behavior from a level’s name.')
exercise(c,m,'snapshot','Read a Committed Snapshot',
 'data has snapshot>=0 and versions [{commit,value}], with unique nonnegative commit timestamps, possibly unsorted. Return the value with greatest commit<=snapshot, or None when no such version exists. All listed versions are committed.',
 '''def solve(data):
     visible=[v for v in data['versions'] if v['commit']<=data['snapshot']]
     return max(visible,key=lambda v:v['commit'])['value'] if visible else None''',
 [('Ignore future',{'snapshot':5,'versions':[{'commit':6,'value':'future'},{'commit':2,'value':'old'},{'commit':5,'value':'current'}]},'current'),('Before creation',{'snapshot':1,'versions':[{'commit':2,'value':'x'}]},None),('Empty',{'snapshot':5,'versions':[]},None),('Timestamp zero',{'snapshot':0,'versions':[{'commit':0,'value':'initial'}]},'initial')],
 ['Filter visibility before choosing newest.','Timestamp equality is visible in this model.'])
exercise(c,m,'write-skew','Check the Combined Invariant',
 'data has on_call (distinct names) and removals (names independently approved from the same snapshot). Apply all removals together and return {remaining,valid}, where remaining is sorted and valid means at least one engineer remains. Duplicate removals are harmless.',
 '''def solve(data):
     remaining=sorted(set(data['on_call'])-set(data['removals']))
     return {'remaining':remaining,'valid':bool(remaining)}''',
 [('Write skew',{'on_call':['a','b'],'removals':['a','b']},{'remaining':[],'valid':False}),('One stays',{'on_call':['a','b'],'removals':['a']},{'remaining':['b'],'valid':True}),('Duplicate removal',{'on_call':['a','b'],'removals':['a','a']},{'remaining':['b'],'valid':True}),('Initially invalid',{'on_call':[],'removals':[]},{'remaining':[],'valid':False})],
 ['Individual checks against a shared snapshot may all pass.','The invariant concerns the combined committed state.'])
m=module(c,'recovery','Durability and optimistic conflict checks',
 'A write-ahead log records enough recovery information before the corresponding durable data changes are considered safe. “Wrote a file” and “the storage stack made it durable” are different claims. Recovery protocols must account for torn writes, ordering, checksums, and checkpoints as appropriate to the storage system.\n\nOur redo model includes only writes and commit markers and assumes data pages start empty. It replays committed transactions in log order and discards uncommitted ones. This is a teaching model, not a database recovery implementation; it excludes undo, page LSNs, concurrent visibility rules, and checkpoint recovery.\n\nOptimistic concurrency control can validate that versions read earlier have not changed before committing. A failed validation means retry or report a conflict. Checking only a write set can miss a read-dependent invariant. Conversely, checking a few item versions is not a general serializability proof if phantom rows, predicates, or other dependencies are omitted.')
exercise(c,m,'redo-log','Recover Only Committed Writes',
 'data is log records: [write,tx,key,value] or [commit,tx]. Each transaction has at most one commit and no writes after it. Starting from an empty dict, replay writes belonging to committed transactions in original log order. Ignore all uncommitted writes. Return the dict.',
 '''def solve(data):
     committed={r[1] for r in data if r[0]=='commit'}; state={}
     for record in data:
         if record[0]=='write' and record[1] in committed: state[record[2]]=record[3]
     return state''',
 [('Crash before second commit',[['write','a','x',1],['commit','a'],['write','b','x',2]],{'x':1}),('Committed overwrite',[['write','a','x',1],['commit','a'],['write','b','x',2],['commit','b']],{'x':2}),('No commit',[['write','a','x',1]],{}),('Empty',[],{})],
 ['First identify which transactions committed.','Keep write ordering; grouping writes by transaction can change this model’s result.'])
exercise(c,m,'optimistic-validation','Validate Every Read Version',
 'data has read_versions and current_versions dicts of key to integer version. Return true iff every read key still exists with the same version. Changes to keys not read do not conflict in this simplified item-version model.',
 '''def solve(data):
     return all(key in data['current_versions'] and data['current_versions'][key]==version for key,version in data['read_versions'].items())''',
 [('Changed read',{'read_versions':{'a':1},'current_versions':{'a':2}},False),('Unrelated change',{'read_versions':{'a':1},'current_versions':{'a':1,'b':9}},True),('Deleted key',{'read_versions':{'a':0},'current_versions':{}},False),('No reads',{'read_versions':{},'current_versions':{'b':1}},True)],
 ['Missing is different from version zero.','Predicate reads would require additional conflict tracking.'])
challenge(c,'Design storage for a job queue with claim, complete, retry, and audit operations. Define the transactions and indexes. Show a failure schedule that creates duplicate work or violates a quota under weak isolation. Explain crash recovery and which external effects are outside the transaction.',
 ['Write the invariant before selecting an isolation level.','Specify query shapes and justify indexes using selectivity and write cost.','Show at least two concurrent transactions step by step.','Separate committed visibility, durability, and external side effects.','Describe retry behavior after a serialization or version conflict.'])

c=course('system-design','System Design from First Principles',
 'Turn requirements into capacity budgets, admission controls, failure policies, and defensible designs.',['distributed-systems'],
 [('Google SRE: Handling Overload','https://sre.google/sre-book/handling-overload/'),('Google SRE: Monitoring Distributed Systems','https://sre.google/sre-book/monitoring-distributed-systems/')])
m=module(c,'requirements','Requirements and capacity estimates',
 'Start a design with user-visible behavior: who uses it, what operations matter, expected load, tolerated loss, latency targets, and trust boundaries. Separate requirements from implementation choices. “Use a queue” is a proposed mechanism; “accept bursts without losing acknowledged jobs” is a requirement.\n\nCapacity estimates expose assumptions. Convert request rate to bytes per day, apply retention, then account for replication, indexes, and overhead. Use units on every line. A precise calculation from a guessed input remains a guess; use ranges and identify which measurement would reduce uncertainty.\n\nLittle’s law relates long-run average work in a stable system to arrival rate times average time in the system. Keep the boundary consistent: requests in a service, jobs in a queue, or users in a session. It does not directly calculate p99 latency or describe an indefinitely growing overloaded queue.')
exercise(c,m,'storage-budget','Estimate Retained Data',
 'data has requests_per_second, bytes_per_request, retention_days, and replicas, all nonnegative. Return raw retained bytes using 86400 seconds/day and multiplication by replicas. Exclude indexes, compression, and metadata explicitly.',
 '''def solve(data):
     return data['requests_per_second']*data['bytes_per_request']*86400*data['retention_days']*data['replicas']''',
 [('Replicated day',{'requests_per_second':10,'bytes_per_request':100,'retention_days':1,'replicas':3},259200000),('No retention',{'requests_per_second':10,'bytes_per_request':100,'retention_days':0,'replicas':3},0),('Half day',{'requests_per_second':1,'bytes_per_request':10,'retention_days':0.5,'replicas':1},432000)],
 ['Carry units through requests/second × bytes/request × seconds.','This is raw payload capacity, not total disk provisioning.'])
exercise(c,m,'little-law','Connect Latency and In-Flight Work',
 'data has arrival_per_second>=0 and mean_seconds>=0 for a stable system with a consistent measurement boundary. Return expected mean number of items in the system using Little’s law.',
 '''def solve(data):
     return data['arrival_per_second']*data['mean_seconds']''',
 [('Busy service',{'arrival_per_second':200,'mean_seconds':0.25},50),('No arrivals',{'arrival_per_second':0,'mean_seconds':3},0),('Long jobs',{'arrival_per_second':0.5,'mean_seconds':10},5)],
 ['L = lambda × W.','Do not substitute a tail percentile for the mean.'])
m=module(c,'overload','Admission, queues, and backpressure',
 'Queues move waiting; they do not create processing capacity. If arrivals sustainably exceed departures, an unbounded queue grows until latency or memory becomes unacceptable. A bounded queue forces an explicit policy: reject, shed low-priority work, block producers, or spill durably with a defined limit.\n\nBackpressure communicates limited capacity upstream. It needs a boundary: slowing one producer does not help if other producers ignore it. Rate limiting restricts admission over time, while concurrency limits bound in-flight work. A token bucket permits bursts up to its capacity and replenishes at a stated rate.\n\nDesign error responses and retry guidance together. Blind immediate retries after overload amplify demand. Reserve capacity for control operations and recovery, and consider per-tenant fairness. Our queue and token-bucket models make ordering explicit because changing whether you admit or serve first changes behavior at the boundary.')
exercise(c,m,'bounded-queue','Make Overload Visible',
 'data has capacity>=0, service>=0, and arrivals (nonnegative integer counts per tick). Initially queue=0. Each tick first admit up to remaining capacity, drop excess, then serve up to service. Return {remaining,dropped}. Capacity includes all admitted waiting work in this model.',
 '''def solve(data):
     queue=0; dropped=0
     for incoming in data['arrivals']:
         accepted=min(incoming,data['capacity']-queue)
         dropped+=incoming-accepted; queue=max(0,queue+accepted-data['service'])
     return {'remaining':queue,'dropped':dropped}''',
 [('Burst',{'capacity':3,'service':1,'arrivals':[5,1,1]},{'remaining':2,'dropped':2}),('No buffer',{'capacity':0,'service':5,'arrivals':[2]},{'remaining':0,'dropped':2}),('Drains',{'capacity':5,'service':2,'arrivals':[3,0]},{'remaining':0,'dropped':0}),('No ticks',{'capacity':2,'service':1,'arrivals':[]},{'remaining':0,'dropped':0})],
 ['Follow admit-then-serve ordering exactly.','Track dropped work separately from remaining work.'])
exercise(c,m,'token-bucket','Allow a Bounded Burst',
 'data has capacity>=0 tokens, rate>=0 tokens/second, and nondecreasing nonnegative request times. Start full at time 0. Refill up to capacity before each request; accept iff at least one token remains, then consume one. Return booleans.',
 '''def solve(data):
     tokens=data['capacity']; previous=0; accepted=[]
     for now in data['times']:
         tokens=min(data['capacity'],tokens+(now-previous)*data['rate']); previous=now
         ok=tokens>=1; accepted.append(ok)
         if ok: tokens-=1
     return accepted''',
 [('Burst and refill',{'capacity':2,'rate':1,'times':[0,0,0,0.5,1]},[True,True,False,False,True]),('No refill',{'capacity':1,'rate':0,'times':[0,100]},[True,False]),('Capped idle refill',{'capacity':1,'rate':10,'times':[10,10]},[True,False]),('Zero capacity',{'capacity':0,'rate':1,'times':[0,2]},[False,False])],
 ['Update elapsed time even on rejection.','Refill cannot exceed bucket capacity.'])
m=module(c,'failure-policy','Caches, health signals, and recovery',
 'A cache trades freshness and complexity for lower latency or load. Define what the key means, when entries expire, whether negative results are cached, and what happens on a miss storm. Expiration is a policy, not proof that the origin changed exactly at that instant. If correctness requires fresh data, a cache needs a stronger validation strategy.\n\nA circuit breaker temporarily rejects calls after a failure threshold to avoid repeatedly stressing an unhealthy dependency. Real implementations need a recovery probe or half-open state, concurrency semantics, and careful error classification. The exercise is intentionally only the closed-to-open transition.\n\nObservability should connect symptoms to user impact: traffic, errors, latency, and saturation, plus durable job age or completion rate where relevant. A design is incomplete without recovery: draining backlogs, replaying durable records, rotating credentials, and testing restoration. Explain degraded behavior as clearly as the happy path.')
exercise(c,m,'ttl-cache','Define Freshness at the Boundary',
 'data has now and entries [{key,value,expires}]. Keys are unique and times numeric. Return a dict of entries whose expires>now; equality is expired. Do not fetch or refresh anything.',
 '''def solve(data):
     return {e['key']:e['value'] for e in data['entries'] if e['expires']>data['now']}''',
 [('Boundary',{'now':5,'entries':[{'key':'a','value':1,'expires':5},{'key':'b','value':2,'expires':6}]},{'b':2}),('All expired',{'now':10,'entries':[{'key':'a','value':0,'expires':1}]},{}),('Cached null',{'now':0,'entries':[{'key':'a','value':None,'expires':1}]},{'a':None})],
 ['Make the expiration comparison explicit.','A stored null value is not the same as absence.'])
exercise(c,m,'circuit-breaker','Stop After Consecutive Failures',
 'data has threshold>=1 and outcomes (true=success, false=failure). A closed breaker counts consecutive failures, resetting on success. Return the zero-based outcome index that first reaches threshold and opens it, or None. No recovery state is modeled.',
 '''def solve(data):
     failures=0
     for i,ok in enumerate(data['outcomes']):
         failures=0 if ok else failures+1
         if failures>=data['threshold']: return i
     return None''',
 [('Success resets',{'threshold':2,'outcomes':[False,True,False,False]},3),('Never opens',{'threshold':2,'outcomes':[False,True,False]},None),('Immediate',{'threshold':1,'outcomes':[False]},0),('Empty',{'threshold':2,'outcomes':[]},None)],
 ['Consecutive failures are different from total failures.','A production breaker needs a recovery policy too.'])
challenge(c,'Design a multi-tenant agent execution service: submit jobs, stream progress, cancel work, and retrieve results. Give a first capacity estimate, an API sketch, storage and queue choices, failure behavior, and a recovery plan. Compare two plausible architectures instead of naming one universal best design.',
 ['State load, latency, durability, tenant isolation, and cost assumptions.','Calculate storage and in-flight work with units and a range of inputs.','Explain overload behavior and prevent retry amplification.','Trace timeout, duplicate submission, worker crash, and stale result scenarios.','Choose observable signals, recovery procedures, and a tradeoff that would change your design.'])
