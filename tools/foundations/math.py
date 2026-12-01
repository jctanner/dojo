c=course('discrete-math','Discrete Math for Programmers',
 'Turn requirements into logic, relations, graphs, counting arguments, and invariants.',[],
 [('MIT: Mathematics for Computer Science','https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/')])
m=module(c,'logic','Logic and counterexamples',
 'A proposition is a statement with a truth value. A predicate is a rule that becomes a proposition when you supply its inputs. “Every completed job has a result” is a universal claim: one completed job without a result disproves it. Testing examples can find that counterexample; passing finitely many tests does not prove an unrestricted claim.\n\nImplication P → Q is false only when P is true and Q is false. If no job completed, the statement above is still true: it did not promise that a job would complete. Do not confuse this with the converse, Q → P. A cached result could exist before this run completes.\n\nA set represents membership, ignoring duplicates and order. Use intersection for requirements that must both hold, union for alternatives, and difference for exclusions. Before coding, write down the universe of objects and exactly which predicate admits each one.')
exercise(c,m,'implication','Find a Counterexample',
 'data is a list of [P,Q] boolean pairs. Return the zero-based index of the first pair that falsifies P implies Q, or null (Python None) if none does.',
 '''def solve(data):
     return next((i for i,(p,q) in enumerate(data) if p and not q), None)''',
 [('Failure after a vacuous case',[[False,False],[True,False]],1),('All valid',[[False,True],[True,True]],None),('Empty domain',[],None),('First counterexample',[[True,False],[True,False]],0)],
 ['Only true implies false is false.','A universal statement over an empty domain has no counterexample.'])
exercise(c,m,'sets','Translate an Access Rule',
 'data contains member, paid, and banned lists of integer user IDs. Return sorted unique IDs in both member and paid but not banned.',
 '''def solve(data):
     return sorted((set(data['member']) & set(data['paid'])) - set(data['banned']))''',
 [('Mixed membership',{'member':[1,2,3,3],'paid':[2,3,4],'banned':[3]},[2]),('No members',{'member':[],'paid':[1],'banned':[]},[]),('Duplicate IDs',{'member':[2,2,1],'paid':[1,2,2],'banned':[]},[1,2])],
 ['Membership is not a count.','Apply exclusion after intersection.'])
m=module(c,'relations','Relations and dependency graphs',
 'A binary relation is a set of ordered pairs. An equivalence relation is reflexive (x relates to itself), symmetric (x relates to y implies y relates to x), and transitive (x relates to y and y to z implies x relates to z). Those properties let you partition a domain into equivalence classes. “Has the same content hash” is intended as an equivalence relation; “is a direct dependency of” is not.\n\nA directed graph represents a relation as edges. Reachability includes paths with several edges, not only immediate neighbors. Keep a visited set: cycles otherwise cause unbounded traversal. A dependency scheduler needs an acyclic graph for a topological ordering, but a general graph can legitimately contain cycles.\n\nAn invariant is a claim preserved by every transition. For traversal, visited contains only nodes reachable from the start. To argue completeness, explain why every reachable neighbor will eventually be considered.')
exercise(c,m,'equivalence','Audit a Relation',
 'data has domain (distinct integers) and pairs ([a,b] within that domain). Return whether the relation is reflexive, symmetric, and transitive as a dict with those three boolean keys. Empty-domain properties hold vacuously.',
 '''def solve(data):
     r=set(map(tuple,data['pairs']))
     return {'reflexive':all((x,x) in r for x in data['domain']),
             'symmetric':all((b,a) in r for a,b in r),
             'transitive':all((a,d) in r for a,b in r for c,d in r if b==c)}''',
 [('Identity',{'domain':[1,2],'pairs':[[1,1],[2,2]]},{'reflexive':True,'symmetric':True,'transitive':True}),('Missing closure',{'domain':[1,2,3],'pairs':[[1,2],[2,3]]},{'reflexive':False,'symmetric':False,'transitive':False}),('Empty',{'domain':[],'pairs':[]},{'reflexive':True,'symmetric':True,'transitive':True}),('Symmetric not transitive',{'domain':[1,2],'pairs':[[1,2],[2,1]]},{'reflexive':False,'symmetric':True,'transitive':False})],
 ['Represent pairs as tuples in a set.','Transitivity checks every composable pair of edges.'])
exercise(c,m,'reachability','Follow Dependencies Safely',
 'data has edges (directed integer pairs) and start. Return sorted reachable nodes, including start by the zero-length path. Cycles and disconnected components are allowed.',
 '''def solve(data):
     seen={data['start']}; todo=[data['start']]
     while todo:
         node=todo.pop()
         for a,b in data['edges']:
             if a==node and b not in seen:
                 seen.add(b); todo.append(b)
     return sorted(seen)''',
 [('Chain and island',{'start':1,'edges':[[1,2],[2,3],[8,9]]},[1,2,3]),('Cycle',{'start':2,'edges':[[1,2],[2,1],[2,2]]},[1,2]),('Isolated',{'start':7,'edges':[]},[7])],
 ['Record a node before adding its neighbors.','Reachability follows directed edges only.'])
m=module(c,'proof','Counting and inductive invariants',
 'Induction proves a claim over natural numbers with a base case and a step: assuming the claim for n, establish it for n+1. A loop proof follows the same structure: initialize an invariant, preserve it on each iteration, then use it with the exit condition. Termination needs its own argument, such as a nonnegative integer that strictly decreases.\n\nFor balanced parentheses, every prefix has at least as many opening as closing parentheses, and the final balance is zero. Checking only final balance accepts “)(”, a useful counterexample.\n\nCounting also starts with a precise model. Ordered choices with replacement, ordered choices without replacement, and unordered subsets have different answers. Choosing k distinct machines from n, where order does not matter, gives the binomial coefficient n choose k. Pascal’s identity splits choices into those containing a particular machine and those excluding it. This supplies both a recurrence and a proof.')
exercise(c,m,'prefix-invariant','Check Every Prefix',
 'data is a string containing only parentheses. Return true exactly when it is balanced: no prefix has negative balance and final balance is zero.',
 '''def solve(data):
     balance=0
     for char in data:
         balance += 1 if char=='(' else -1
         if balance<0: return False
     return balance==0''',
 [('Nested','(()())',True),('Bad prefix',')(',False),('Unclosed','(()',False),('Empty','',True)],
 ['Final balance alone is insufficient.','State what balance means after reading each prefix.'])
exercise(c,m,'combinations','Count Replica Placements',
 'data has nonnegative integers n and k. Return the number of unordered ways to choose k distinct machines from n; return 0 when k>n. Count exactly using integers.',
 '''def solve(data):
     import math
     return math.comb(data['n'],data['k']) if data['k']<=data['n'] else 0''',
 [('Three of five',{'n':5,'k':3},10),('Choose none',{'n':0,'k':0},1),('Too many',{'n':3,'k':4},0),('Larger count',{'n':20,'k':10},184756)],
 ['Order does not distinguish placements.','Explain Pascal’s recurrence even if you use math.comb.'])
challenge(c,'Design a dependency scheduler for agent tasks. Define what “ready” means, choose a graph representation, and explain how you reject cycles. Give a small graph that breaks a naive implementation. Write a loop invariant and a termination argument. Do not rely on a successful test run as a proof.',
 ['Define edge direction, missing-node behavior, and the empty graph.','Distinguish reachability, direct dependency, and equivalence.','Give an explicit cyclic counterexample.','State initialization, preservation, and exit implications of the invariant.','Explain a decreasing quantity or bound that establishes termination.'])

c=course('algorithms-foundations','Algorithms: Why They Work',
 'Reason about search, amortization, greedy choices, dynamic programming, and graph traversal.',['discrete-math'],
 [('MIT: Introduction to Algorithms','https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/')])
m=module(c,'cost','Cost models and amortization',
 'Big-O bounds how a cost grows with input size; it is not a stopwatch reading. First name the operation you count and the input parameter. Binary search makes logarithmically many comparisons in a sorted random-access sequence, but constructing or sorting that sequence costs something too. A hash table typically offers expected constant-time lookup under suitable assumptions; a claim of unconditional worst-case constant time needs more justification.\n\nAmortized analysis bounds a sequence of operations, even if an individual operation is expensive. A dynamic array that doubles capacity copies many items on a resize, but repeated doubling creates a geometric sum of copies. This differs from averaging over random inputs.\n\nIn the first exercise, model item copies explicitly. In the second, maintain a search interval whose left boundary is the earliest possible insertion point. Explain why each update preserves that invariant and reduces the interval.')
exercise(c,m,'array-growth','Account for Resizing',
 'data is n>=0 appends to an initially empty array of capacity 1. On a full array, double capacity and copy every existing item. Return total copied items, excluding the n new writes.',
 '''def solve(data):
     capacity=1; copies=0
     for size in range(data):
         if size==capacity:
             copies+=size; capacity*=2
     return copies''',
 [('Just past a power',5,7),('Empty',0,0),('Exactly full',8,7),('First item',1,0),('Next resize',9,15)],
 ['Resizing before the fifth append copies four items.','Sum capacities, not array sizes on every append.'])
exercise(c,m,'lower-bound','Find the First Possible Position',
 'data has sorted numeric values and target. Return the first index with value>=target, or len(values) if none. Aim for logarithmic comparisons; tests check the result, so explain complexity separately.',
 '''def solve(data):
     a=data['values']; lo=0; hi=len(a)
     while lo<hi:
         mid=(lo+hi)//2
         if a[mid]<data['target']: lo=mid+1
         else: hi=mid
     return lo''',
 [('Duplicates',{'values':[1,3,3,7],'target':3},1),('Beyond end',{'values':[1,2],'target':4},2),('Empty',{'values':[],'target':4},0),('Before start',{'values':[2,3],'target':1},0)],
 ['Use a half-open interval [lo,hi).','Equality must keep searching to the left.'])
m=module(c,'choices','Greedy decisions and optimal substructure',
 'A greedy algorithm commits to a locally attractive choice. It needs a reason that this choice can belong to an optimum. For unweighted interval scheduling, choosing the earliest finishing compatible interval leaves at least as much room as any other first choice. An exchange argument can replace the first interval in an optimum with this choice without reducing its size. The argument does not automatically extend to weighted intervals.\n\nDynamic programming stores solutions to overlapping subproblems. Define the state before writing the recurrence. For minimum coin count, dp[x] is the minimum number of coins totaling x; impossible states are infinity and dp[0]=0. For coins 1,3,4 and amount 6, greedily choosing 4 gives three coins, while 3+3 uses two.\n\nThe state must contain everything that affects future choices. If each coin has limited availability, the unlimited-coin state no longer expresses the whole problem.')
exercise(c,m,'intervals','Choose Compatible Work',
 'data is a list of [start,end] intervals with start<end. Return the maximum number of nonoverlapping intervals. An interval ending at t is compatible with one starting at t. All jobs have equal value.',
 '''def solve(data):
     end=float('-inf'); count=0
     for a,b in sorted(data,key=lambda x:x[1]):
         if a>=end: count+=1; end=b
     return count''',
 [('Long job loses',[[0,10],[1,2],[2,3],[3,4]],3),('Touching',[[0,1],[1,2]],2),('Empty',[],0),('Negative times',[[-4,-2],[-3,0],[-2,-1]],2)],
 ['Sort by finish, not duration or start.','Why can an optimum’s first interval be exchanged?'])
exercise(c,m,'coin-change','Break the Greedy Rule',
 'data has coins (distinct positive integers) and amount>=0. Coins are unlimited. Return minimum number needed to total amount, or -1 if impossible.',
 '''def solve(data):
     amount=data['amount']; dp=[0]+[float('inf')]*amount
     for x in range(1,amount+1):
         dp[x]=min((dp[x-coin]+1 for coin in data['coins'] if coin<=x),default=float('inf'))
     return -1 if dp[amount]==float('inf') else dp[amount]''',
 [('Greedy counterexample',{'coins':[1,3,4],'amount':6},2),('Impossible',{'coins':[2,4],'amount':3},-1),('Zero',{'coins':[],'amount':0},0),('No coins',{'coins':[],'amount':2},-1)],
 ['Initialize the zero subproblem.','Keep unreachable distinct from zero.'])
m=module(c,'graphs','Traversal, trees, and retained state',
 'Breadth-first search visits an unweighted graph in layers. When a node is first discovered, its distance is minimal because every earlier layer has already been expanded. A queue supplies the ordering; a visited map prevents cycles and repeated work. With adjacency lists, traversal costs O(V+E). Repeatedly scanning every edge for every node changes that bound even if tests still pass.\n\nA tree is a connected acyclic undirected graph. General graphs need extra care because a node can be reached by several paths. Weighted shortest paths require different reasoning: the fewest edges need not be the cheapest path.\n\nAlgorithmic state also determines resource use. An LRU cache preserves recency, while a set only preserves membership. A correct eviction policy is not enough for production: discuss lookup and update cost, value size, concurrency, and what happens when a requested object is larger than the whole cache.')
exercise(c,m,'bfs','Shortest Unweighted Route',
 'data has directed edges, start, and goal (integer nodes). Return shortest edge count or -1 if unreachable. The route from a node to itself has length zero.',
 '''def solve(data):
     from collections import deque
     adj={}
     for a,b in data['edges']: adj.setdefault(a,[]).append(b)
     q=deque([(data['start'],0)]); seen={data['start']}
     while q:
         node,d=q.popleft()
         if node==data['goal']: return d
         for nxt in adj.get(node,[]):
             if nxt not in seen: seen.add(nxt); q.append((nxt,d+1))
     return -1''',
 [('Shortcut',{'edges':[[1,2],[2,3],[1,3]],'start':1,'goal':3},1),('Cycle and island',{'edges':[[1,2],[2,1]],'start':1,'goal':3},-1),('Self',{'edges':[],'start':1,'goal':1},0),('Two edges',{'edges':[[1,2],[2,3]],'start':1,'goal':3},2)],
 ['Mark visited when enqueuing.','Use a queue rather than a stack.'])
exercise(c,m,'lru','Preserve Recency',
 'data has capacity>=0 (number of entries) and requests (string keys). Initially empty, count cache misses. On every access the key becomes most recent; a miss inserts it and evicts the least recent if needed. Capacity zero always misses.',
 '''def solve(data):
     from collections import OrderedDict
     cache=OrderedDict(); misses=0
     for key in data['requests']:
         if key in cache: cache.move_to_end(key)
         else:
             misses+=1; cache[key]=True
             if len(cache)>data['capacity']: cache.popitem(last=False)
     return misses''',
 [('Hit changes eviction',{'capacity':2,'requests':['a','b','a','c','a','b']},4),('No space',{'capacity':0,'requests':['a','a']},2),('Empty',{'capacity':1,'requests':[]},0),('Repeated hit',{'capacity':1,'requests':['a','a','a']},1)],
 ['A hit must update recency too.','FIFO and LRU disagree after a hit.'])
challenge(c,'You need to schedule jobs with dependencies, deadlines, and optional priorities. Separate three versions: unweighted independent intervals, weighted intervals, and a dependency graph. Choose an algorithm for each; do not reuse a greedy proof outside its assumptions. Include costs for preparing input and storing state.',
 ['Define an objective and precise input size for each version.','Give a greedy counterexample where its assumptions fail.','State a DP state or graph invariant in plain language.','Distinguish worst-case, expected, and amortized cost.','Explain why small passing tests do not establish a complexity bound.'])

c=course('probability-statistics','Probability and Statistics for Engineers',
 'Reason about base rates, uncertainty, experiments, latency distributions, and noisy measurements.',['discrete-math'],
 [('MIT: Introduction to Probability and Statistics','https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/')])
m=module(c,'uncertainty','Conditional probability and base rates',
 'Probability assigns weights to possible outcomes under a model. Conditional probability restricts attention to a condition: P(A|B)=P(A and B)/P(B), when P(B)>0. It is not generally equal to P(B|A). A detector can catch almost every fault yet have mostly false alarms if faults are rare.\n\nBayes’ rule combines a prior base rate with likelihoods. Imagine a large population, count true positives and false positives, then divide true positives by all positives. This count-based reasoning often exposes a missing denominator.\n\nExpectation is a probability-weighted average, not necessarily a possible individual outcome. Variance measures squared distance from that average. Independence is an assumption, not a synonym for “different services”: a shared power supply can correlate failures. State assumptions before multiplying probabilities or interpreting an expected cost.')
exercise(c,m,'bayes','Interpret a Positive Alert',
 'data has prior=P(fault), sensitivity=P(alert|fault), and false_positive=P(alert|no fault), all in [0,1]. Return P(fault|alert), or None when an alert has probability zero.',
 '''def solve(data):
     tp=data['prior']*data['sensitivity']
     fp=(1-data['prior'])*data['false_positive']
     return tp/(tp+fp) if tp+fp else None''',
 [('Rare faults',{'prior':0.01,'sensitivity':0.9,'false_positive':0.1},1/12),('Perfect detector',{'prior':0.2,'sensitivity':1,'false_positive':0},1),('Impossible alert',{'prior':0,'sensitivity':1,'false_positive':0},None),('Certain fault',{'prior':1,'sensitivity':0.5,'false_positive':0.1},1)],
 ['Compute true and false positive probability mass.','Conditioning needs a nonzero denominator.'])
exercise(c,m,'moments','Average Cost and Variability',
 'data is a nonempty list of [value,probability] pairs with probabilities summing to 1. Return {mean,variance}, using population variance E[(X-mean)^2].',
 '''def solve(data):
     mean=sum(x*p for x,p in data)
     return {'mean':mean,'variance':sum(p*(x-mean)**2 for x,p in data)}''',
 [('Two outcomes',[[0,0.5],[2,0.5]],{'mean':1,'variance':1}),('Constant',[[5,1]],{'mean':5,'variance':0}),('Asymmetric',[[-1,0.25],[3,0.75]],{'mean':2,'variance':3})],
 ['Do not divide by the number of outcomes.','Weight squared deviations by probability.'])
m=module(c,'sampling','Sampling and uncertainty intervals',
 'A population quantity is usually unknown; a sample statistic estimates it. Repeating a sampling procedure would produce different estimates. For independent observations with finite variance, the standard error of the sample mean is estimated by sample standard deviation divided by sqrt(n). The sample variance uses n-1, unlike the variance of a fully specified distribution.\n\nA normal-approximation interval mean ± 1.96 standard errors is a teaching approximation. Small samples, heavy tails, correlated observations, and selection bias can make it misleading. A frequentist 95% confidence procedure has a long-run coverage interpretation, not a guarantee that 95% of observations lie inside this particular interval.\n\nAlways inspect distribution shape. A median can look healthy while a small fraction of users experience extreme latency. Quantile conventions differ, especially for tiny samples; define yours explicitly rather than treating one implementation as universal.')
exercise(c,m,'confidence','Compute an Approximate Mean Interval',
 'data is a list of at least two numeric observations. Return [low,high] using sample variance with n-1 and mean ± 1.96*sqrt(variance/n). This exercise computes a specified approximation, not proof of valid inference for arbitrary data.',
 '''def solve(data):
     import math
     n=len(data); mean=sum(data)/n
     variance=sum((x-mean)**2 for x in data)/(n-1)
     margin=1.96*math.sqrt(variance/n)
     return [mean-margin,mean+margin]''',
 [('Variable sample',[1,2,3],[0.8683934723883335,3.1316065276116665]),('Constant sample',[4,4,4],[4,4]),('Negative mean',[-3,-1],[-3.96,-0.04])],
 ['n-1 estimates sample variance.','The interval concerns a mean, not individual requests.'])
exercise(c,m,'quantile','Expose the Tail',
 'data has nonempty values and p in (0,1]. Return the nearest-rank quantile: sort values and select one-based rank ceil(p*n).',
 '''def solve(data):
     import math
     return sorted(data['values'])[math.ceil(data['p']*len(data['values']))-1]''',
 [('Tail matters',{'values':[1,1,1,1,100],'p':0.95},100),('Median convention',{'values':[4,1,3,2],'p':0.5},2),('Maximum',{'values':[-1,7,2],'p':1},7),('Single value',{'values':[9],'p':0.01},9)],
 ['Nearest rank does not interpolate.','Convert one-based rank to a Python index.'])
m=module(c,'experiments','Experiments and misleading aggregates',
 'An experiment needs a unit of randomization, a metric, an observation window, and a decision rule chosen before inspecting results. Randomizing requests can contaminate treatment if the same user sees both variants; randomizing users may be better. Repeatedly peeking and stopping when a result looks significant changes false-positive behavior unless the procedure accounts for it.\n\nAggregate differences can reverse when the mix of users changes. Compare like with like and consider a fixed weighting over strata, such as device classes. Standardization is not a substitute for randomization: unmeasured confounding can remain.\n\nFor independent repeated trials, “at least one success” is often easiest through its complement: one minus the probability all fail. Reliability calculations using that formula inherit the independence assumption. A retry during a persistent outage is not a fresh independent draw, and retry traffic can worsen the outage.')
exercise(c,m,'standardization','Compare the Same Population Mix',
 'data is a list of strata with weight, a_success, a_total, b_success, b_total. Totals are positive; weights are nonnegative and sum to 1. Return the weighted average of B rate minus A rate, using the same weights for both.',
 '''def solve(data):
     return sum(s['weight']*(s['b_success']/s['b_total']-s['a_success']/s['a_total']) for s in data)''',
 [('Equal strata', [{'weight':0.5,'a_success':8,'a_total':10,'b_success':9,'b_total':10},{'weight':0.5,'a_success':1,'a_total':10,'b_success':2,'b_total':10}],0.1),('Unequal sample counts',[{'weight':1,'a_success':50,'a_total':100,'b_success':6,'b_total':10}],0.1),('Negative effect',[{'weight':1,'a_success':4,'a_total':5,'b_success':1,'b_total':5}],-0.6)],
 ['Compute a rate within each stratum first.','Do not let observed sample counts replace the supplied target weights.'])
exercise(c,m,'independent-trials','State the Independence Assumption',
 'data has success probability p in [0,1] per independent trial and n>=0 trials. Return the probability of at least one success.',
 '''def solve(data):
     return 1-(1-data['p'])**data['n']''',
 [('Two chances',{'p':0.5,'n':2},0.75),('No trials',{'p':1,'n':0},0),('Never succeeds',{'p':0,'n':8},0),('One chance',{'p':0.2,'n':1},0.2)],
 ['Complement: all n trials fail.','Explain why correlated failures break the model.'])
challenge(c,'A new agent strategy has a higher task completion rate but doubles p99 latency. Design an experiment to decide whether to ship it. Include randomization, stratification, sample uncertainty, cost, and a stopping rule. Explain why retries and repeated tasks from the same user may violate independence.',
 ['Name a primary metric and explicit latency/cost guardrails.','Choose a randomization unit and identify contamination risks.','Distinguish uncertainty in a mean from the distribution of individual outcomes.','Describe base-rate or population-mix effects.','Give a decision rule and explain what evidence would change your mind.'])

c=course('linear-algebra-optimization','Linear Algebra, Calculus, and Optimization',
 'Build geometric intuition, compute gradients, and keep numerical calculations stable.',['discrete-math'],
 [('MIT: Linear Algebra','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/'),('MIT: Single Variable Calculus','https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/')])
m=module(c,'geometry','Vectors, projections, and transformations',
 'A vector can represent a point, direction, feature collection, or parameter set. Its interpretation matters: adding meters to seconds makes no physical sense even if both fit in an array. The dot product sums coordinatewise products. With an orthonormal coordinate system it measures alignment, scaled by vector lengths.\n\nProjecting a onto a nonzero vector b gives ((a·b)/(b·b))b. The residual is perpendicular to b. A zero vector has no direction, so the projection exercise explicitly chooses the zero output for that case rather than dividing by zero.\n\nA matrix represents a linear map once bases are fixed. For A of shape m×n and x of length n, Ax has length m. Track shapes before implementing loops: shape reasoning catches many errors before any numerical test. A linear map preserves addition and scalar multiplication; adding a bias makes the map affine.')
exercise(c,m,'projection','Separate Parallel and Residual Components',
 'data contains equal-length numeric vectors a and b. Return the projection of a onto b. For an all-zero b return a zero vector of the same length.',
 '''def solve(data):
     a,b=data['a'],data['b']; norm=sum(x*x for x in b)
     scale=sum(x*y for x,y in zip(a,b))/norm if norm else 0
     return [scale*x for x in b]''',
 [('Axis',{'a':[3,4],'b':[1,0]},[3,0]),('Diagonal',{'a':[2,0],'b':[1,1]},[1,1]),('No direction',{'a':[3,4],'b':[0,0]},[0,0]),('Opposite',{'a':[-2,0],'b':[1,0]},[-2,0])],
 ['Divide by squared length, not length.','Check that the residual has zero dot product with b.'])
exercise(c,m,'matrix-vector','Track the Shapes',
 'data has matrix (list of rows) and vector. Each row length equals vector length. Return matrix times vector as a list, including an empty list for a matrix with no rows.',
 '''def solve(data):
     return [sum(a*b for a,b in zip(row,data['vector'])) for row in data['matrix']]''',
 [('Rectangular',{'matrix':[[1,2,3],[0,-1,1]],'vector':[2,1,0]},[4,-1]),('No rows',{'matrix':[],'vector':[1]},[]),('Zero columns',{'matrix':[[],[]],'vector':[]},[0,0]),('Identity',{'matrix':[[1,0],[0,1]],'vector':[3,4]},[3,4])],
 ['The output has one entry per row.','A zero-column row has dot product zero.'])
m=module(c,'derivatives','Derivatives, gradients, and a descent step',
 'A derivative describes local sensitivity: a small input change dx produces approximately f′(x)dx. The gradient collects partial derivatives for a scalar function of several variables. The chain rule composes local sensitivities; this is the central idea behind backpropagation.\n\nFor squared error L(w)=mean((w*x-y)^2), the derivative is mean(2*x*(w*x-y)). Gradient descent updates w to w-learning_rate*gradient. A sufficiently small step can reduce a smooth loss locally; a large step can overshoot, and nonconvex objectives need not reach a global optimum. The learning rate has consequences, not magical default correctness.\n\nA central finite difference (f(x+h)-f(x-h))/(2h) approximates a derivative. It is useful for checking a hand-derived gradient. Taking h arbitrarily small is not always better because floating-point subtraction loses significant digits. Test a range of steps and compare relative error.')
exercise(c,m,'gradient-step','Take One Descent Step',
 'data contains a nonempty samples list of [x,y], scalar w, and nonnegative lr. Return one gradient-descent update for mean squared error of predictions w*x, with no bias and no factor of 1/2 in the loss.',
 '''def solve(data):
     grad=sum(2*x*(data['w']*x-y) for x,y in data['samples'])/len(data['samples'])
     return data['w']-data['lr']*grad''',
 [('Move toward fit',{'samples':[[1,2],[2,4]],'w':0,'lr':0.1},1),('Already fits',{'samples':[[1,2]],'w':2,'lr':0.1},2),('Frozen',{'samples':[[1,2]],'w':0,'lr':0},0),('Negative gradient direction',{'samples':[[1,0]],'w':2,'lr':0.25},1)],
 ['Differentiate the square and the inner prediction.','Average over samples before stepping.'])
exercise(c,m,'finite-difference','Check a Derivative Numerically',
 'data has x and h>0. Return the central finite-difference approximation to the derivative of f(x)=x^3 at x, using the supplied h. Do not replace it with the exact derivative.',
 '''def solve(data):
     x,h=data['x'],data['h']
     return ((x+h)**3-(x-h)**3)/(2*h)''',
 [('Visible approximation error',{'x':2,'h':0.5},12.25),('At zero',{'x':0,'h':0.1},0.01),('Negative input',{'x':-1,'h':0.5},3.25)],
 ['The expected result includes finite-step error.','For this polynomial the approximation is 3*x*x+h*h.'])
m=module(c,'numerics','Stable normalization and conditioning',
 'Mathematically equivalent formulas can behave differently in floating point. Softmax turns scores into positive weights summing to one, but exponentiating a score of 1000 directly can overflow. Subtracting the maximum score preserves the result while keeping all exponent arguments nonpositive. Log-sum-exp uses the same shift before taking a logarithm.\n\nStability concerns how an algorithm handles rounding. Conditioning concerns how much the true answer changes when the input changes slightly. A stable algorithm cannot recover information absent from poorly conditioned data. Nearly dependent matrix columns can make inferred coefficients sensitive even when predictions look reasonable.\n\nAlways inspect scales, dimensions, and limiting cases. What happens when all scores are equal, one dominates, or every score is very negative? These cases are more informative than only testing modest positive numbers. Normalized weights alone do not establish that a model is calibrated.')
exercise(c,m,'softmax','Normalize Without Overflow',
 'data is a nonempty list of finite scores. Return numerically stable softmax probabilities in the original order.',
 '''def solve(data):
     import math
     largest=max(data); weights=[math.exp(x-largest) for x in data]
     total=sum(weights)
     return [x/total for x in weights]''',
 [('Large equal scores',[1000,1000],[0.5,0.5]),('Unequal',[0,1],[0.2689414213699951,0.7310585786300049]),('Single',[-1000],[1]),('Shifted negative',[-1001,-1000],[0.2689414213699951,0.7310585786300049])],
 ['Subtract the maximum before exponentiation.','A shared additive shift must not change the output.'])
exercise(c,m,'logsumexp','Keep a Sum in Log Space',
 'data is a nonempty list of finite scores. Return log(sum(exp(score))) without overflowing for large scores.',
 '''def solve(data):
     import math
     maximum=max(data)
     return maximum+math.log(sum(math.exp(x-maximum) for x in data))''',
 [('Large inputs',[1000,1000],1000.6931471805599),('Zero scores',[0,0],0.6931471805599453),('Single',[-1000],-1000),('Separated',[0,-1000],0)],
 ['Factor exp(maximum) out of the sum.','Add the maximum back after taking the logarithm.'])
challenge(c,'Explain how you would fit a linear model to task latency from input size and concurrency. Define matrix and parameter shapes, the loss, its gradient, and a gradient-check procedure. Discuss feature scaling, correlated features, and a learning rate that makes the loss diverge.',
 ['Track units and every matrix/vector shape.','Derive a gradient with the chain rule.','Compare finite differences across several step sizes.','Separate numerical instability from ill-conditioning.','Explain why a lower training loss alone does not establish predictive quality.'])
