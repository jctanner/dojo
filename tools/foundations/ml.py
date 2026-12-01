c=course('machine-learning-foundations','Machine Learning Fundamentals',
 'Connect losses, evaluation, regularization, leakage, embeddings, and attention to concrete computations.',['probability-statistics','linear-algebra-optimization'],
 [('Google: Machine Learning Crash Course','https://developers.google.com/machine-learning/crash-course'),('Attention Is All You Need','https://arxiv.org/abs/1706.03762')])
m=module(c,'evaluation','Prediction, loss, and evaluation',
 'A model maps inputs to predictions; a loss quantifies how those predictions differ from a target. Training minimizes an objective on training data. Evaluation asks whether performance transfers to the intended use population. Those are different questions. A model that memorizes training examples can have excellent training loss and poor generalization.\n\nBinary cross-entropy penalizes confident wrong probabilities more strongly than uncertain ones. Classification metrics instead require a decision threshold. Precision asks how many predicted positives are correct; recall asks how many actual positives were found. Neither replaces understanding the cost of each error.\n\nSplit data according to the real deployment problem. A random row split can leak information when several rows describe the same user, document, or incident. Time-based deployment often needs a time-based evaluation. Keep a final test set separate from tuning, and document the behavior of metrics when denominators are zero.')
exercise(c,m,'confusion','Compute Precision and Recall',
 'data contains equally sized labels (0 or 1) and probabilities in [0,1], plus threshold. Predict positive when probability>=threshold. Return {tp,fp,fn,precision,recall}. Define a metric with denominator zero as 0 for this exercise.',
 '''def solve(data):
     tp=fp=fn=0
     for label,p in zip(data['labels'],data['probabilities']):
         predicted=p>=data['threshold']
         if predicted and label==1: tp+=1
         elif predicted: fp+=1
         elif label==1: fn+=1
     return {'tp':tp,'fp':fp,'fn':fn,'precision':tp/(tp+fp) if tp+fp else 0,'recall':tp/(tp+fn) if tp+fn else 0}''',
 [('Mixed errors',{'labels':[1,0,1,0],'probabilities':[0.9,0.8,0.2,0.1],'threshold':0.5},{'tp':1,'fp':1,'fn':1,'precision':0.5,'recall':0.5}),('Boundary positive',{'labels':[1],'probabilities':[0.5],'threshold':0.5},{'tp':1,'fp':0,'fn':0,'precision':1,'recall':1}),('Empty',{'labels':[],'probabilities':[],'threshold':0.5},{'tp':0,'fp':0,'fn':0,'precision':0,'recall':0}),('No predictions',{'labels':[1],'probabilities':[0.1],'threshold':0.5},{'tp':0,'fp':0,'fn':1,'precision':0,'recall':0})],
 ['Precision conditions on predicted positives.','Recall conditions on actual positives.'])
exercise(c,m,'cross-entropy','Penalize Confident Mistakes',
 'data is a nonempty list of [label,probability] pairs, label 0 or 1 and probability strictly between 0 and 1. Return mean binary cross-entropy using natural logarithms.',
 '''def solve(data):
     import math
     return -sum(y*math.log(p)+(1-y)*math.log1p(-p) for y,p in data)/len(data)''',
 [('Uncertain',[[1,0.5],[0,0.5]],0.6931471805599453),('Confident correct',[[1,0.9],[0,0.1]],0.10536051565782628),('Confident wrong',[[1,0.1],[0,0.9]],2.302585092994046)],
 ['For a positive label the loss is -log(p).','Average per example, not per class.'])
m=module(c,'generalization','Leakage, regularization, and model selection',
 'Data leakage makes evaluation easier than deployment by exposing information unavailable when a real prediction is made. Examples include fitting preprocessing on all data, splitting duplicate documents across train and test, or using a field written only after the outcome. A group-overlap check catches one class of leakage, not every possible source.\n\nRegularization adds a preference for some models over others. L2 weight regularization penalizes large coefficients, often reducing sensitivity at the cost of bias. Its effect depends on feature scaling and the precise objective convention. State whether a factor of 1/2 is included rather than silently borrowing a gradient formula.\n\nUse validation data to select hyperparameters, and preserve test data for a final assessment. Repeatedly tuning against the test set makes it part of the training process in practice. Compare against simple baselines and inspect performance across meaningful slices. Better average loss can conceal a regression for a small but important group.')
exercise(c,m,'group-leakage','Keep Evaluation Groups Separate',
 'data has train_groups and test_groups lists of string IDs. Return sorted unique group IDs appearing in both. Empty output proves only no group-ID overlap, not absence of all leakage.',
 '''def solve(data):
     return sorted(set(data['train_groups']) & set(data['test_groups']))''',
 [('Repeated user',{'train_groups':['b','a','a'],'test_groups':['a','c','b']},['a','b']),('Disjoint',{'train_groups':['a'],'test_groups':['b']},[]),('Empty training',{'train_groups':[],'test_groups':['a']},[])],
 ['Deduplicate group IDs before comparing.','A time-leaking feature can exist even with disjoint users.'])
exercise(c,m,'regularization','Add the Stated L2 Gradient',
 'data has weights and data_gradient of equal length, lambda>=0, and lr>=0. Objective is data_loss + lambda*sum(w^2), without a 1/2 factor. Return one gradient step on every weight; no bias term is present.',
 '''def solve(data):
     return [w-data['lr']*(g+2*data['lambda']*w) for w,g in zip(data['weights'],data['data_gradient'])]''',
 [('Shrink without data gradient',{'weights':[2,-2],'data_gradient':[0,0],'lambda':0.5,'lr':0.1},[1.8,-1.8]),('No penalty',{'weights':[1],'data_gradient':[2],'lambda':0,'lr':0.25},[0.5]),('Combine gradients',{'weights':[2],'data_gradient':[-1],'lambda':0.5,'lr':0.1},[1.9]),('Empty parameters',{'weights':[],'data_gradient':[],'lambda':1,'lr':0.1},[])],
 ['Differentiate the square: 2*lambda*w.','Apply the data and penalty gradients in the same step.'])
m=module(c,'representations','Embeddings and attention',
 'An embedding represents an object as a vector whose geometry is useful for a task. Cosine similarity compares direction after dividing out lengths. A high similarity is a model-dependent signal, not proof that two texts mean the same thing. Retrieval evaluation needs relevant examples, distractors, and a definition of success.\n\nScaled dot-product attention computes scores between a query and keys, divides by sqrt(key dimension), normalizes with softmax, and forms a weighted sum of values. Keys determine weights; values provide the mixed information. A mask excludes forbidden positions before normalization.\n\nThe exercise implements one query and one attention head with supplied vectors. It does not train a transformer, implement positional information, or establish reasoning ability. Use it to trace shapes and data flow. Numerical stability from the preceding course still matters: subtract the maximum allowed score before exponentiating, and define behavior when every key is masked.')
exercise(c,m,'cosine','Compare Directions',
 'data has equal-length vectors a and b. Return cosine similarity. If either vector has zero norm, return 0 by this exercise’s explicit convention.',
 '''def solve(data):
     import math
     a,b=data['a'],data['b']; denom=math.sqrt(sum(x*x for x in a))*math.sqrt(sum(x*x for x in b))
     return sum(x*y for x,y in zip(a,b))/denom if denom else 0''',
 [('Same direction',{'a':[1,1],'b':[2,2]},1),('Orthogonal',{'a':[1,0],'b':[0,1]},0),('Opposite',{'a':[1,0],'b':[-1,0]},-1),('Zero vector',{'a':[0,0],'b':[1,1]},0)],
 ['Divide the dot product by both norms.','Zero-vector similarity needs an explicit convention.'])
exercise(c,m,'attention','Compute One Masked Attention Query',
 'data has nonempty query of dimension d, nonempty keys (each length d), values (one equal-length value vector per key), and allowed (one boolean per key). Return softmax(query dot key / sqrt(d)) weighted sum of values, excluding masked keys. If all keys are masked, return a zero vector of value dimension.',
 '''def solve(data):
     import math
     scores=[sum(a*b for a,b in zip(data['query'],key))/math.sqrt(len(data['query'])) for key in data['keys']]
     indices=[i for i,ok in enumerate(data['allowed']) if ok]
     result=[0.0]*len(data['values'][0])
     if not indices: return result
     largest=max(scores[i] for i in indices)
     weights={i:math.exp(scores[i]-largest) for i in indices}; total=sum(weights.values())
     for i,weight in weights.items():
         for j,v in enumerate(data['values'][i]): result[j]+=weight/total*v
     return result''',
 [('Uniform mixture',{'query':[0,0],'keys':[[1,0],[0,1]],'values':[[2,0],[0,4]],'allowed':[True,True]},[1,2]),('Mask dominates large score',{'query':[1000],'keys':[[0],[1]],'values':[[3],[99]],'allowed':[True,False]},[3]),('All masked',{'query':[1],'keys':[[1]],'values':[[4,5]],'allowed':[False]},[0,0]),('Nonuniform weights',{'query':[1],'keys':[[0],[1]],'values':[[0],[1]],'allowed':[True,True]},[0.7310585786300049]),('Scale by key dimension',{'query':[2,0,0,0],'keys':[[0,0,0,0],[1,0,0,0]],'values':[[0],[1]],'allowed':[True,True]},[0.7310585786300049])],
 ['Mask before choosing the softmax maximum and denominator.','The output dimension comes from values, not keys.'])
challenge(c,'Design an evaluation for an agent that chooses which tool to call. Include a baseline, dataset splits, leakage checks, error costs, a loss or metric, and analysis by task type. Explain where embeddings or attention might help and what evidence would justify the added complexity.',
 ['Separate training objective, decision threshold, and deployment metric.','Keep related users/documents/incidents out of conflicting splits.','Account for rare but costly errors and uncertainty.','Compare against a simple deterministic baseline.','State what your evaluation cannot establish about unseen tasks or safety.'])

c=course('performance-gpu','Performance and GPU Systems',
 'Build bottleneck models, reason about GPU execution and communication, and design real measurements.',['computer-systems','concurrency-correctness','linear-algebra-optimization'],
 [('NVIDIA: CUDA Programming Guide','https://docs.nvidia.com/cuda/cuda-programming-guide/'),('NVIDIA: CUDA Best Practices Guide','https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/')])
m=module(c,'bottlenecks','Profiling and limits to speedup',
 'Optimize a measured bottleneck, not the most interesting-looking code. Define whether the target is latency, throughput, memory use, energy, or cost. Measure a representative workload and include setup or transfer costs when they matter to users. A kernel benchmark and end-to-end application timing answer different questions.\n\nAmdahl’s law bounds speedup when only part of a fixed workload improves: total time relative to baseline is (1-f)+f/s, where f is the improved fraction and s its speedup. Accelerating 90% of work infinitely still leaves the other 10%. The model assumes the workload and other costs stay fixed.\n\nA roofline-style lower bound compares compute time and memory-transfer time. Arithmetic intensity is operations per byte. Taking their maximum assumes ideal overlap and attainable rates; it is a bound, not a promised runtime. Real execution adds latency, launch overhead, dependencies, and imperfect utilization.')
exercise(c,m,'amdahl','Bound the Payoff',
 'data has fraction in [0,1] and speedup>=1 for that fraction of a fixed workload. Return overall speedup 1/((1-fraction)+fraction/speedup). Ignore new overhead.',
 '''def solve(data):
     return 1/((1-data['fraction'])+data['fraction']/data['speedup'])''',
 [('Half accelerated',{'fraction':0.5,'speedup':2},4/3),('No improved work',{'fraction':0,'speedup':100},1),('Everything improved',{'fraction':1,'speedup':4},4),('Diminishing returns',{'fraction':0.9,'speedup':10},100/19)],
 ['Add relative times before taking the reciprocal.','A speedup factor is not a time fraction.'])
exercise(c,m,'roofline','Identify an Idealized Bottleneck',
 'data has nonnegative operations and bytes, positive ops_per_second and bytes_per_second. Return {seconds,bottleneck}, where seconds=max(compute time,memory time), bottleneck is compute, memory, or balanced for exact equality. Rates and traffic are given idealized inputs.',
 '''def solve(data):
     compute=data['operations']/data['ops_per_second']; memory=data['bytes']/data['bytes_per_second']
     return {'seconds':max(compute,memory),'bottleneck':'compute' if compute>memory else 'memory' if memory>compute else 'balanced'}''',
 [('Memory bound',{'operations':100,'bytes':1000,'ops_per_second':1000,'bytes_per_second':100},{'seconds':10,'bottleneck':'memory'}),('Compute bound',{'operations':1000,'bytes':10,'ops_per_second':100,'bytes_per_second':100},{'seconds':10,'bottleneck':'compute'}),('Balanced',{'operations':100,'bytes':100,'ops_per_second':100,'bytes_per_second':100},{'seconds':1,'bottleneck':'balanced'}),('No work',{'operations':0,'bytes':0,'ops_per_second':1,'bytes_per_second':1},{'seconds':0,'bottleneck':'balanced'})],
 ['Convert both demands into seconds.','The larger idealized time limits completion.'])
m=module(c,'gpu-execution','GPU work grouping and memory traffic',
 'A GPU executes many threads organized into groups. CUDA exposes threads, blocks, and grids; hardware schedules groups of threads and shares some resources within a block. The exact capacities and scheduling details depend on the device. More threads do not guarantee more useful parallel work if memory, registers, or dependencies limit progress.\n\nNearby thread accesses to nearby memory can be combined into fewer memory transactions. Our segment-count exercise models this geometry explicitly, but real coalescing depends on access width, alignment, cache behavior, and architecture. A load crossing a segment boundary touches both segments.\n\nBranch divergence can cause a group to execute different paths with different active lanes. The exercise counts distinct lane outcomes as a teaching proxy; it is not a cycle estimate. Predication, compiler transformations, reconvergence, and independent thread scheduling complicate actual timing. Native profiling is required to decide whether a particular branch is worth changing.')
exercise(c,m,'memory-segments','Count Accessed Segments',
 'data has nonnegative addresses (one per lane), width>0 bytes per access, segment>0 bytes. Return the number of distinct aligned segments touched by all byte ranges [address,address+width). This is a transaction-geometry model, not a device timing result.',
 '''def solve(data):
     segments=set()
     for address in data['addresses']:
         segments.update(range(address//data['segment'],(address+data['width']-1)//data['segment']+1))
     return len(segments)''',
 [('Contiguous lanes',{'addresses':[0,4,8,12],'width':4,'segment':16},1),('Strided lanes',{'addresses':[0,16,32,48],'width':4,'segment':16},4),('Cross boundary',{'addresses':[15],'width':2,'segment':16},2),('No lanes',{'addresses':[],'width':4,'segment':16},0)],
 ['Include the last byte address, not the exclusive end.','Merge segments shared by different lanes.'])
exercise(c,m,'divergence','Count Distinct Branch Paths',
 'data has outcomes (booleans per active lane) and group_size>0. Split lanes into consecutive groups, including a final partial group. Return one integer per group: number of distinct boolean outcomes, either 1 or 2. Empty input returns []. This is a path-count proxy, not timing.',
 '''def solve(data):
     return [len(set(data['outcomes'][i:i+data['group_size']])) for i in range(0,len(data['outcomes']),data['group_size'])]''',
 [('Mixed group',{'outcomes':[True,False,True,True],'group_size':4},[2]),('Separate uniform groups',{'outcomes':[True,True,False,False],'group_size':2},[1,1]),('Partial group',{'outcomes':[True,False,True],'group_size':2},[2,1]),('No work',{'outcomes':[],'group_size':4},[])],
 ['Count paths within each group, not globally.','Do not invent inactive lanes for the final group.'])
m=module(c,'scaling','Batching, communication, and measurement',
 'Batching can amortize fixed overhead and improve device utilization, while increasing waiting time and memory demand. Compare per-item throughput with user-visible latency. A batch size that wins an offline benchmark can violate an interactive deadline. Measure a range instead of assuming larger is always better.\n\nDistributed training also communicates gradients or parameters. A simple ring all-reduce model has 2*(p-1) steps and transfers 2*(p-1)/p times the tensor size per worker. The formula assumes a particular decomposition and effective link bandwidth; topology, contention, overlap, and implementation choices change actual performance.\n\nFor a native GPU lab, record device, driver, framework, precision, shapes, and memory footprint. Warm up, synchronize at the measurement boundary, repeat trials, and distinguish host-to-device transfers from kernel execution. Run on hardware you control; this course’s browser Python does not execute CUDA or verify hardware speedups. A useful report includes a failed hypothesis, not just the fastest number.')
exercise(c,m,'batching','Amortize Fixed Work',
 'data has items>=0, batch_size>=1, overhead_ms>=0 per nonempty batch, and item_ms>=0 per item. Batches run sequentially with no overlap. Return {batches,total_ms}. Final partial batch pays full overhead.',
 '''def solve(data):
     batches=(data['items']+data['batch_size']-1)//data['batch_size']
     return {'batches':batches,'total_ms':batches*data['overhead_ms']+data['items']*data['item_ms']}''',
 [('Partial batch',{'items':10,'batch_size':4,'overhead_ms':2,'item_ms':1},{'batches':3,'total_ms':16}),('No items',{'items':0,'batch_size':4,'overhead_ms':2,'item_ms':1},{'batches':0,'total_ms':0}),('One batch',{'items':4,'batch_size':4,'overhead_ms':2,'item_ms':1},{'batches':1,'total_ms':6}),('Individual',{'items':3,'batch_size':1,'overhead_ms':2,'item_ms':1},{'batches':3,'total_ms':9})],
 ['Use ceiling division for nonempty batches.','The item cost is paid only for actual items.'])
exercise(c,m,'allreduce','Estimate Ring Communication',
 'data has workers>=1, tensor_bytes>=0, bandwidth>0 bytes/second, latency>=0 seconds per step. Return the idealized ring all-reduce time 2*(p-1)*latency + 2*(p-1)/p*tensor_bytes/bandwidth. One worker needs no communication.',
 '''def solve(data):
     p=data['workers']
     return 2*(p-1)*data['latency']+2*(p-1)/p*data['tensor_bytes']/data['bandwidth']''',
 [('Two workers',{'workers':2,'tensor_bytes':1000,'bandwidth':1000,'latency':0.1},1.2),('Single worker',{'workers':1,'tensor_bytes':1000,'bandwidth':1000,'latency':0.1},0),('Four workers',{'workers':4,'tensor_bytes':1000,'bandwidth':1000,'latency':0.1},2.1),('Latency only model',{'workers':3,'tensor_bytes':0,'bandwidth':1000,'latency':0.1},0.4)],
 ['Keep bandwidth in bytes per second.','Adding workers can increase communication overhead.'])
challenge(c,'An inference service becomes slower after moving a small model to a GPU. Design a benchmark plan and an explanation using launch overhead, transfers, batching, memory traffic, and end-to-end latency. Then consider distributing a larger training workload across GPUs. Do not claim a hardware result from these browser models.',
 ['Define workload, baseline, precision, shapes, and target metric.','Measure host/device transfer and execution separately and together.','Use synchronization, warm-up, repeated trials, and hardware metadata.','Predict bottlenecks with Amdahl and compute/bandwidth bounds, then test them.','Explain batching latency and communication costs before proposing more devices.'])
