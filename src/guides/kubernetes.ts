import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'kubernetes',
  reviewed: '2026-12',
  scope: 'Kubernetes 1.38, core APIs and Gateway API v1',
  model:
    'Kubernetes is a database of what you want and a set of loops that keep pushing the real world toward it. You write an object that says "three copies of this image". Separate controllers notice the gap between that and reality, and each closes its own part. Nothing carries out your command from start to finish, so when something is stuck, ask which loop has work it cannot complete, and read what it reported.',
  concepts: [
    {
      id: 'desired-state-and-control-plane',
      title: 'Desired state and the control plane',
      level: 'core',
      gist: 'You store the state you want in the API server, and independent controllers compare it with reality and act on the difference.',
      body: [
        'Every object has a `spec`, what you asked for, and usually a `status`, what is true now. A **controller** watches one kind of object and works to make the two match. It never finishes: if reality drifts, it acts again. This is why a pod you delete by hand comes back.',
        'The **API server** is the only door. Everything reads and writes through it, and it stores objects in **etcd**, the cluster’s database. The **scheduler** looks for pods without a node and picks one. The **controller manager** runs the built-in loops. On each machine a **kubelet** starts the containers of the pods assigned to it and reports back.',
        'These parts do not call each other. Creating a Deployment writes one object. The Deployment controller sees it and writes a ReplicaSet, the ReplicaSet controller writes pods, the scheduler writes a node name into each pod, and the kubelet on that node starts containers.',
        'The design has a useful result. If the control plane is down, containers that are already running keep running. What stops is change: no rollouts, no new pods, no replacement for a pod that dies with its node.',
      ],
      table: {
        columns: ['Component', 'Job', 'If it is down'],
        rows: [
          ['API server', 'Checks and stores every change', 'No changes at all, `kubectl` fails'],
          ['etcd', 'Holds all cluster state', 'The API server cannot work'],
          ['Scheduler', 'Picks a node for new pods', 'New pods stay `Pending`'],
          ['Controller manager', 'Runs the built-in loops', 'No scaling, healing or rollouts'],
          ['kubelet', 'Runs pods on one node', 'That node becomes `NotReady`'],
        ],
      },
      trap: 'Fixing production with `kubectl edit` when the manifests live in Git. The next deploy or the GitOps controller restores the old value, because the declared state wins. Change the source.',
      checks: [
        {
          id: 'apply-to-running',
          question:
            'You run `kubectl apply` on a new Deployment. Trace what happens until a container is running.',
          answer:
            'The API server validates the object and stores it in etcd. The Deployment controller creates a ReplicaSet, and the ReplicaSet controller creates pods with no node. The scheduler assigns each pod to a node. The kubelet there pulls the image and starts the containers, then reports status back. Each step reacts to a stored object.',
          points: [
            'API server validates and stores in etcd',
            'Deployment, then ReplicaSet, then pods',
            'Scheduler binds pods to nodes',
            'kubelet starts containers and reports status',
          ],
        },
        {
          id: 'control-plane-outage',
          question:
            'The whole control plane goes down for ten minutes. What happens to your running application?',
          answer:
            'Containers that are running keep running and existing Service routing stays in place, so users may notice nothing. But nothing can change. Crashed containers are restarted by the kubelet, while pods lost with a node are not replaced, and scaling and deploys wait until the API server is back.',
          points: [
            'Running pods keep serving',
            'No scheduling, scaling or rollouts',
            'The kubelet still restarts containers locally',
            'Lost nodes are not compensated',
          ],
        },
      ],
    },
    {
      id: 'pods',
      title: 'Why the pod is the unit',
      level: 'core',
      gist: 'A pod is one or more containers that are placed together and share a network address and volumes, and it is replaced, never moved.',
      body: [
        'Containers in one pod always run on the same node. They share an IP address, so they reach each other on `localhost`, and they can share volumes. That allows a helper next to the main program without building it into the same image.',
        'A pod is given a node **once**. If the node fails, that pod is gone, and a controller creates a new one with a new name and a new address. So never store a pod’s IP address, and rarely create a pod directly. A bare pod has nobody to replace it.',
        '**Init containers** run one after another and must finish before the main containers start. They suit setup work. A **sidecar** is an init container with `restartPolicy: Always`. It starts before the application, keeps running beside it, and is stopped after it.',
        'Put two containers in one pod only if they must live, scale and fail together. An API and its database do not. You would not want a second database every time you add an API replica.',
      ],
      example: {
        title: 'A real sidecar',
        lang: 'yaml',
        code: `apiVersion: v1
kind: Pod
metadata:
  name: api
spec:
  initContainers:
    - name: proxy
      image: example/proxy:2.1
      restartPolicy: Always
      startupProbe:
        tcpSocket: { port: 15000 }
  containers:
    - name: api
      image: example/api:1.4`,
        note: 'restartPolicy: Always inside initContainers is what makes it a sidecar. The api container starts only after the proxy passes its startup probe.',
      },
      trap: 'Adding a proxy as a normal second container in a Job. The Job’s main work ends, the proxy does not, and the pod never completes. A sidecar declared as an init container does not hold up the Job.',
      checks: [
        {
          id: 'why-not-containers',
          question: 'Why does Kubernetes schedule pods and not single containers?',
          answer:
            'Some processes have to be together: an app with its proxy or its log shipper. A pod guarantees they land on the same node, share an address and volumes, and start and stop as one. For the scheduler it is one unit with one total of resource requests.',
          points: [
            'Shared network and volumes',
            'Always on the same node',
            'One lifecycle and one scaling unit',
          ],
        },
        {
          id: 'same-pod-or-separate',
          question:
            'A teammate wants the API and its Redis cache in one pod "so they are close". What do you say?',
          answer:
            'Then every API replica brings its own Redis with different contents, both scale together, and every deploy of the API empties the cache. Run Redis as its own workload behind a Service. Sharing a pod is right only for helpers that belong to one instance, such as a proxy.',
          points: [
            'Everything in a pod scales together',
            'Everything restarts on each deploy',
            'Use a separate workload and a Service',
            'Pods are for tightly coupled helpers',
          ],
        },
      ],
    },
    {
      id: 'deployments-and-rollouts',
      title: 'Deployments, ReplicaSets and rollouts',
      level: 'core',
      gist: 'A Deployment changes versions by growing a new ReplicaSet while shrinking the old one, and readiness decides how fast.',
      body: [
        'A **ReplicaSet** keeps a number of identical pods alive. A **Deployment** manages ReplicaSets, one for each version of the pod template. When you change the template, it creates a new ReplicaSet and moves pods over step by step.',
        'Two numbers control the steps, both 25% by default. `maxSurge` is how many extra pods may exist, rounded up. `maxUnavailable` is how many may be missing, rounded down. The rollout continues only when new pods become **ready**, so without a readiness probe a broken version can replace a good one.',
        'If the new pods never become ready, the rollout stops and the old ones keep serving. After `progressDeadlineSeconds`, 600 by default, the Deployment is marked as failed. It does **not** go back on its own. You run `kubectl rollout undo`, or your delivery tool does.',
        'Rolling back scales the old ReplicaSet up again. It restores the pod template and nothing else. A database migration or a changed ConfigMap stays as it is, which is why the previous version must be able to run against the new schema.',
      ],
      example: {
        title: 'A rollout that never drops capacity',
        lang: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4.2
          readinessProbe:
            httpGet: { path: /ready, port: 3000 }`,
        note: 'There are never fewer than four ready pods and never more than five that count toward the rollout. The cluster needs room for the extra one.',
      },
      trap: 'Expecting a failed rollout to undo itself. The Deployment reports `ProgressDeadlineExceeded` and waits. If the pipeline does not check `kubectl rollout status`, it shows green while half of the change is stuck.',
      checks: [
        {
          id: 'rollout-arithmetic',
          question:
            'A Deployment has 10 replicas and default rollout settings. How many pods can exist, and how many must be available, during an update?',
          answer:
            'Up to 13 pods, with at least 8 available. The surge of 25% is 2.5, rounded up to 3. The unavailable share is also 2.5, rounded down to 2. Pods that are still terminating are not counted, so for a while you can see more than 13.',
          points: [
            'Defaults are 25% and 25%',
            'Surge rounds up, unavailable rounds down',
            'At most 13, at least 8',
          ],
        },
        {
          id: 'rollout-stuck',
          question:
            'A new version crashes at startup. What does the default rolling update do, and what does it not do?',
          answer:
            'New pods never become ready, so the Deployment stops replacing old ones, and most of the old pods keep serving. After the progress deadline it is marked as failed. It does not roll back by itself. You undo it or ship a fix, and the pipeline should watch the rollout status.',
          points: [
            'Readiness gates each step',
            'Old pods continue to serve',
            'Marked failed after the deadline',
            'No automatic rollback',
          ],
        },
      ],
    },
    {
      id: 'services-and-dns',
      title: 'Services, labels and DNS',
      level: 'core',
      gist: 'A Service is a stable name and address for whichever ready pods carry the matching labels right now.',
      body: [
        'Pods come and go with new addresses. A **Service** has a fixed virtual IP and a DNS name such as `orders.shop.svc.cluster.local`, which pods in the same namespace can shorten to `orders`. A controller keeps the list of matching pod addresses in **EndpointSlices**, and pods that are not ready are not used.',
        'No process sits behind the virtual IP. On every node, `kube-proxy` or a network plugin installs rules that send a new **connection** to one of the pods. The choice is made once per connection, not once per request.',
        'The types build on each other. `ClusterIP` is reachable only inside the cluster. `NodePort` also opens a port on every node. `LoadBalancer` also asks the cloud provider for an external load balancer. A **headless** Service, with `clusterIP: None`, has no virtual IP, and its DNS name returns the pod addresses.',
        'The link between a Service and its pods is only labels. One wrong letter in the selector is not an error. It gives you a Service with no endpoints.',
      ],
      example: {
        title: 'Port and targetPort',
        lang: 'yaml',
        code: `apiVersion: v1
kind: Service
metadata:
  name: orders
  namespace: shop
spec:
  selector: { app: orders }
  ports:
    - port: 80
      targetPort: 3000`,
        note: 'Clients call http://orders on port 80, and the traffic goes to port 3000 of pods labelled app: orders. If the selector matches nothing, the Service exists and every connection fails.',
      },
      trap: 'Looking for the fault in DNS or the network first. Run `kubectl get endpointslices -l kubernetes.io/service-name=orders`. An empty list means wrong labels or pods that are not ready, and those are the usual causes.',
      checks: [
        {
          id: 'service-no-answer',
          question:
            'Pods are running, the Service exists, and connections to it fail. What do you check, in order?',
          answer:
            'First the endpoints. If the list is empty, compare the Service selector with the pod labels and check that the pods are ready. If there are endpoints, check that `targetPort` is the port the app listens on and that it listens on all interfaces. After that, look at network policies.',
          points: [
            'EndpointSlices first',
            'Selector against labels, then readiness',
            'targetPort and the bind address',
            'Network policy last',
          ],
        },
        {
          id: 'grpc-uneven-load',
          question: 'You scale a gRPC backend from 2 to 10 pods and the new ones stay idle. Why?',
          answer:
            'A Service balances connections, not requests. gRPC keeps one HTTP/2 connection open and sends every call over it, so existing clients stay on the old pods. Balance per request instead: use client-side balancing with a headless Service, or a proxy or mesh that understands HTTP/2.',
          points: [
            'kube-proxy decides per connection',
            'HTTP/2 reuses one long connection',
            'Client-side or proxy balancing per request',
          ],
        },
      ],
    },
    {
      id: 'config-and-secrets',
      title: 'ConfigMaps and Secrets',
      level: 'core',
      gist: 'Both hold configuration outside the image. A Secret is only encoded, so what protects it is access control and encryption you turn on.',
      body: [
        'A **ConfigMap** holds plain settings and a **Secret** holds sensitive ones. A pod reads them as environment variables or as files in a mounted volume. Both live in one namespace, and a ConfigMap is limited to 1 MiB.',
        'Updates behave differently. Environment variables are set when the container starts and never change. Mounted files are updated after a delay, but not when mounted with `subPath`, and your application still has to read them again. Nothing restarts by itself.',
        'A clean way to handle this is to treat configuration as part of the version. Give each ConfigMap a name with a hash of its content, or put that hash in an annotation on the pod template. Then a changed setting starts a normal rollout, and you can roll it back.',
        'Values in a Secret are **base64**, which is an encoding and not encryption. By default they are stored unencrypted in etcd. Turn on encryption at rest, limit who can read Secrets, and consider an external secret store that syncs them in, so that they are not in Git.',
      ],
      trap: 'Committing a Secret manifest because "it is encoded". Anyone can decode base64 in one command. Commit a reference to an external store or an encrypted form.',
      checks: [
        {
          id: 'config-change-ignored',
          question:
            'You changed a ConfigMap and the application still uses the old value. Why, and how do you make it reliable?',
          answer:
            'If it is read as an environment variable, the value is fixed until the container restarts. A mounted file is updated after a delay, but the app has to reload it, and `subPath` mounts never update. Put a hash of the config in the pod template or in its name, so each change triggers a rollout.',
          points: [
            'Environment variables do not change',
            'Mounted files update later, except subPath',
            'The app has to reload',
            'Hash the config to trigger a rollout',
          ],
        },
        {
          id: 'are-secrets-secret',
          question: 'How safe is a Kubernetes Secret out of the box?',
          answer:
            'Not very. The value is base64, stored unencrypted in etcd by default, and readable by anyone with `get` or `list` on Secrets. Anyone who can create pods in the namespace can also mount it. Enable encryption at rest, restrict access tightly, and keep the source in an external manager.',
          points: [
            'base64 is not encryption',
            'Unencrypted in etcd by default',
            'Creating pods implies reading Secrets',
            'Encryption at rest, RBAC, external store',
          ],
        },
      ],
    },
    {
      id: 'probes',
      title: 'Choosing what a probe checks',
      level: 'production',
      gist: 'A failed liveness probe restarts the container and a failed readiness probe only stops its traffic, so each needs a different question.',
      body: [
        'Pick the check by asking what the action would fix. **Liveness** restarts, so it should fail only when a restart helps, such as a deadlock. **Readiness** removes the pod from Services, so it should fail when this pod cannot serve now. **Startup** holds the other two back until the program has started.',
        'The defaults are strict: a check every 10 seconds, a **timeout of 1 second**, and three failures in a row. A busy process that answers in 1.2 seconds therefore counts as failing, exactly when it is under load. Restarting it moves the load to the others.',
        'Dependencies need thought. If readiness checks a database that every replica shares, a database problem makes all pods unready at once, and clients get connection failures in place of your own error page. Check what is specific to this pod, and handle a shared outage in the application.',
        'If the process exits by itself when it is broken, you may not need a liveness probe. The kubelet restarts an exited container anyway.',
      ],
      example: {
        title: 'Three different questions',
        lang: 'yaml',
        code: `startupProbe:
  httpGet: { path: /live, port: 3000 }
  periodSeconds: 5
  failureThreshold: 30
livenessProbe:
  httpGet: { path: /live, port: 3000 }
  periodSeconds: 10
  timeoutSeconds: 3
  failureThreshold: 6
readinessProbe:
  httpGet: { path: /ready, port: 3000 }
  periodSeconds: 5
  timeoutSeconds: 2`,
        note: 'Startup may take 5 × 30 = 150 seconds. After that, a stuck process is restarted after about a minute, but stops receiving traffic much sooner.',
      },
      trap: 'Solving a slow start with a long `initialDelaySeconds` on liveness. It delays the detection of real hangs on every start, and it still fails on the day startup takes longer. Use a startup probe.',
      checks: [
        {
          id: 'readiness-shared-database',
          question: 'Should a readiness probe fail when the shared database is down?',
          answer:
            'Usually not. All replicas would become unready together, the Service would have no endpoints, and clients would see connection errors where a clear error or cached data was possible. Let readiness describe this pod. It can make sense when the pod is useless without that dependency and others may still reach it.',
          points: [
            'A shared dependency fails all pods at once',
            'No endpoints means no response at all',
            'Readiness is about this pod',
            'Name the exception',
          ],
        },
        {
          id: 'restart-loop-on-boot',
          question:
            'An app needs 70 seconds to start and has only a default liveness probe on its HTTP port. What happens, and what do you change?',
          answer:
            'The probe runs every 10 seconds and gives up after 3 failures, so the container is killed within about 30 seconds and never finishes starting. Add a startup probe with room to spare, such as 30 attempts 5 seconds apart. Liveness begins only after the startup probe has passed.',
          points: [
            'Default period 10 s, threshold 3',
            'Killed before startup completes',
            'A startup probe holds liveness back',
          ],
        },
      ],
    },
    {
      id: 'requests-and-limits',
      title: 'Requests, limits and who gets evicted',
      level: 'production',
      gist: 'Requests are promises used for placing pods, limits are ceilings enforced by the kernel, and usage above the request is borrowed.',
      body: [
        'The scheduler looks only at **requests**. It adds up what the pods on a node have asked for, not what they use. A cluster can be 20% busy and still refuse a pod, because the capacity is already promised.',
        'When CPU is contested, the kernel shares it in proportion to requests. A CPU **limit** is a hard ceiling that throttles even when the node is idle, so many teams leave it off for latency-sensitive services and set good requests. Memory cannot be shared out like that. Set a memory limit, and for steady services make it equal to the request.',
        'When a node runs low on memory, the kubelet **evicts** pods. Those using more than they requested go first, ordered by priority and by how far over they are. A pod with no requests is over from its first byte.',
        'The **QoS class** is a label that follows from your settings. `Guaranteed` means requests equal limits for CPU and memory in every container, `BestEffort` means neither is set, and everything else is `Burstable`. Requests should come from measurements. Since version 1.35 you can also change CPU and memory of a running pod in place.',
      ],
      table: {
        columns: ['', 'Request', 'Limit'],
        rows: [
          ['Used by', 'The scheduler and the autoscaler', 'The kernel on the node'],
          ['CPU', 'Share when the node is busy', 'Throttled above it'],
          ['Memory', 'Protection from eviction', 'Killed above it'],
          ['If it is missing', 'Placed anywhere, evicted first', 'May use what the node has'],
        ],
      },
      trap: 'Copying the same generous requests into every service. Nodes fill up on paper, new pods stay `Pending`, the autoscaler buys machines, and actual usage stays low.',
      checks: [
        {
          id: 'pending-on-idle-cluster',
          question:
            'Nodes show 20% CPU use, but a new pod stays `Pending` with "Insufficient cpu". How is that possible?',
          answer:
            'Scheduling is based on requests, not on usage. Existing pods have reserved nearly all of the CPU even though they use little of it. Compare requests with measured use and lower the inflated ones. Adding nodes also works, but you pay for capacity that nobody uses.',
          points: [
            'The scheduler counts requests',
            'Reserved is not the same as used',
            'Right-size requests before adding nodes',
          ],
        },
        {
          id: 'who-is-evicted',
          question:
            'A node runs short of memory. Which pods are evicted first, and how do you protect an important one?',
          answer:
            'Pods that use more memory than they requested go first, ordered by priority and by how far they are over. Pods without requests are always over. To protect one, set a realistic memory request, make the limit equal to it, and give it a higher priority class.',
          points: [
            'Usage above the request goes first',
            'Then priority, then the size of the excess',
            'Realistic requests protect the pod',
            'A priority class helps',
          ],
        },
      ],
    },
    {
      id: 'scheduling',
      title: 'Placing pods: affinity, taints and spread',
      level: 'production',
      gist: 'Affinity pulls a pod toward nodes, a taint pushes pods away unless they tolerate it, and spread constraints keep replicas apart.',
      body: [
        'The scheduler first removes nodes that cannot run the pod, then scores the rest. Your rules can take part in either step. A **required** rule filters and can leave a pod `Pending`. A **preferred** rule only changes the score.',
        '**Node affinity** is a wish of the pod: run me where this label exists. A **taint** is a refusal by the node: nobody here without permission. The permission is a **toleration**. It allows a pod onto the node but does not send it there. To reserve nodes for a team you need both, the taint to keep others out and the affinity to bring yours in.',
        'Replicas help only if they do not fail together. A **topology spread constraint** limits how uneven the count may be between zones or nodes. With `maxSkew: 1` across three zones, six replicas become two in each.',
        'These rules count only when a pod is placed. Nothing is moved afterwards, so scaling down or losing a zone can leave an uneven layout until pods are recreated.',
      ],
      example: {
        title: 'Spread replicas over zones',
        lang: 'yaml',
        code: `topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway
    labelSelector:
      matchLabels: { app: api }
    matchLabelKeys: [pod-template-hash]`,
        note: 'ScheduleAnyway makes it a preference. DoNotSchedule would leave pods Pending when a zone is full. The hash key counts only pods of the same version, so a rollout spreads properly.',
      },
      trap: 'Using required anti-affinity "one per node" on a service that scales. When replicas outnumber nodes, the extra pods stay `Pending`, usually during the peak you were scaling for.',
      checks: [
        {
          id: 'taint-not-enough',
          question:
            'You taint GPU nodes and add the toleration to the training jobs. Some jobs still land on normal nodes. Why?',
          answer:
            'A toleration only permits a pod to use the tainted node. It does not attract it. Add node affinity or a node selector for the GPU label so the jobs must go there. Requesting the GPU resource also has that effect. The taint keeps other workloads out.',
          points: [
            'A toleration allows, it does not attract',
            'Affinity or a selector attracts',
            'Dedicated nodes need both',
          ],
        },
        {
          id: 'zone-outage-all-replicas',
          question:
            'You had six replicas, one zone failed, and the service went down. What was missing?',
          answer:
            'Nothing required the replicas to be in different zones, so most or all sat in the zone that failed. Add a topology spread constraint on the zone label with a skew of 1, keep enough capacity in the remaining zones, and check that storage and load balancers are also not tied to one zone.',
          points: [
            'Replicas alone do not spread',
            'Spread constraint on the zone key',
            'Spare capacity in the other zones',
            'Zonal storage can still pin a pod',
          ],
        },
      ],
    },
    {
      id: 'ingress-and-gateway',
      title: 'Getting traffic in: Ingress and Gateway API',
      level: 'production',
      gist: 'Ingress and Gateway API objects only describe HTTP routes, and a controller you install runs the proxy that follows them.',
      body: [
        'A `LoadBalancer` Service gives you one external address per service and works on connections. For web traffic you want one entry point that routes by host and path and ends TLS. That is what an **Ingress** or a **Gateway** describes.',
        'The object alone does nothing. An **Ingress controller**, a proxy such as Traefik, HAProxy or a cloud load balancer, must be installed to read it. A cluster without one accepts your Ingress and gives it no address.',
        'The Ingress API is stable but **frozen**. It covers hosts, paths and TLS, and everything else went into annotations that differ between controllers. The Kubernetes project now recommends **Gateway API**. The community’s own Ingress NGINX controller was retired in March 2026 and gets no more security fixes, so many teams are migrating.',
        'Gateway API splits the work by role. The platform team owns the `Gateway`: addresses, ports and certificates. Application teams own `HTTPRoute` objects that attach to it. Header matching and weighted traffic are part of the standard, so a canary needs no annotation.',
      ],
      example: {
        title: 'A canary with weights',
        lang: 'yaml',
        code: `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
spec:
  parentRefs:
    - name: public
  hostnames: [shop.example.com]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: api-v1, port: 80, weight: 95 }
        - { name: api-v2, port: 80, weight: 5 }`,
        note: 'About 5% of the requests to /api reach the new version. By default the Gateway named public accepts routes only from its own namespace.',
      },
      trap: 'Creating a `LoadBalancer` Service for every microservice. Each one can become a billed cloud load balancer with its own address and certificate, and nothing is shared.',
      checks: [
        {
          id: 'ingress-no-address',
          question:
            'You created an Ingress and it never gets an address. No errors anywhere. What is the most likely reason?',
          answer:
            'No controller is handling it. An Ingress is only a description, and the API server accepts it even if nothing reads it. Check that an Ingress controller is installed and that `ingressClassName` matches its class. If both are right, read the controller’s own logs.',
          points: [
            'The object needs a controller',
            'The ingress class has to match',
            'Look at the controller’s logs',
          ],
        },
        {
          id: 'why-gateway-api',
          question: 'What does Gateway API give you that Ingress does not?',
          answer:
            'Ingress standardizes only hosts, paths and TLS, so other features became annotations that work with one vendor. Gateway API has traffic weights, header matching and gRPC routes in the standard. It also separates roles: operators own the Gateway, teams own their routes. Ingress is frozen, not removed.',
          points: [
            'Portable features in place of annotations',
            'Separate objects for operators and app teams',
            'Weights and header matching built in',
            'Ingress is frozen but still supported',
          ],
        },
      ],
    },
    {
      id: 'autoscaling',
      title: 'Autoscaling pods and nodes',
      level: 'production',
      gist: 'The pod autoscaler changes replicas from a metric ratio, and the node autoscaler adds machines only when pods cannot be placed.',
      body: [
        'The **Horizontal Pod Autoscaler** checks metrics every 15 seconds by default and computes `ceil(current replicas × current value ÷ target)`. Four pods at 90% with a target of 60% become six. Differences under 10% are ignored.',
        'CPU utilization is a percentage of the **request**. If a container has no CPU request, the autoscaler cannot compute it and does nothing. If the request is too low, a pod can show 300% while it is fine.',
        'Scaling up acts at once. Scaling down uses the highest recommendation of the last five minutes, which prevents flapping. The limits on both can be tuned per workload.',
        'A **node autoscaler** reacts to pods that are `Pending`, and it also counts requests, not usage. So a spike goes through a chain: metric delay, new pods, new machine, image pull, startup, readiness. This takes minutes. Scale on something that moves earlier than CPU, such as queue length or requests in flight, and keep some spare room.',
      ],
      example: {
        title: 'Scale early, shrink slowly',
        lang: 'yaml',
        code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 30
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 600`,
        note: 'A target of 60% leaves room for the time that new pods need to start. maxReplicas also protects the database from too many connections.',
      },
      trap: 'Setting `replicas` in the manifest while an autoscaler manages the same Deployment. Every apply resets the count, and the service shrinks in the middle of the day. Remove the field.',
      checks: [
        {
          id: 'hpa-arithmetic',
          question:
            'A Deployment has 5 pods at 80% CPU and an autoscaling target of 50%. How many replicas follow? And at 53%?',
          answer:
            'Eight. The formula is current replicas times current value divided by target: 5 × 80 ÷ 50 = 8. At 53% the ratio is 1.06, which is within the default tolerance of 10%, so nothing changes.',
          points: [
            'ceil(5 × 80 / 50) = 8',
            'Percentage is relative to the request',
            '10% tolerance prevents small changes',
          ],
        },
        {
          id: 'autoscaler-too-late',
          question:
            'Traffic triples within a minute, the autoscaler works, and users still see errors for five minutes. What do you change?',
          answer:
            'Scaling has a chain of delays: metrics, scheduling, perhaps a new node, image pull and startup. Keep more headroom with a lower target or a higher minimum, scale on a leading signal such as queue length, make images and startup faster, and shed load meanwhile. For known peaks, scale ahead of time.',
          points: [
            'Name the chain of delays',
            'Headroom or a higher minimum',
            'A leading metric instead of CPU',
            'Faster startup',
            'Schedule known peaks',
          ],
        },
      ],
    },
    {
      id: 'shutdown-and-disruption',
      title: 'Graceful shutdown and disruption budgets',
      level: 'production',
      gist: 'A pod gets its stop signal at the same moment the cluster starts to route around it, so for a short time it must serve while leaving.',
      body: [
        'When a pod is deleted, two things start **in parallel**. The kubelet runs the `preStop` hook and then sends `SIGTERM`. The control plane marks the endpoint as not ready, and every node and load balancer has to learn about it. If your process exits at once, new connections still arrive for a moment and fail.',
        'So wait a little before stopping. A `preStop` sleep of a few seconds gives the change time to spread. Then handle `SIGTERM`: stop accepting, finish open requests, exit. All of it has to fit in `terminationGracePeriodSeconds`, 30 by default, after which the rest is killed.',
        'Pods also stop because of maintenance. A **PodDisruptionBudget** says how many pods may be missing at a time during a **voluntary** disruption, such as draining a node for an upgrade. It does not help against a crash, and it does not limit a rollout of the Deployment itself.',
        'A budget can also block. If it allows zero disruptions, which is what `minAvailable: 1` means for a single replica, the drain never completes. Set `unhealthyPodEvictionPolicy: AlwaysAllow`, so pods that are already broken cannot hold up an upgrade.',
      ],
      example: {
        title: 'Leave slowly, and one at a time',
        lang: 'yaml',
        code: `# In the pod template
spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      image: registry.example.com/api:1.4.2
      lifecycle:
        preStop:
          sleep: { seconds: 5 }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: api }`,
        note: 'The sleep runs inside the grace period, so 40 seconds are left for open requests. The built-in sleep action needs no shell in the image.',
      },
      trap: 'Failing the readiness probe on `SIGTERM` and calling it solved. The endpoint is already marked not ready on deletion. What is missing is time for the news to arrive, not another signal.',
      checks: [
        {
          id: 'errors-during-deploy',
          question:
            'Each deploy causes a few seconds of 502 errors, although the app handles `SIGTERM` and exits quickly. Why?',
          answer:
            'Exiting quickly is the problem. The signal and the removal from the load balancer happen in parallel, so some proxies still send traffic to a process that is gone. Add a short `preStop` sleep, then drain open requests, and keep the total inside the grace period. Also check readiness on the new pods.',
          points: [
            'Termination and endpoint removal run in parallel',
            'Keep serving for a few seconds',
            'preStop sleep, then drain',
            'Stay within the grace period',
          ],
        },
        {
          id: 'drain-never-ends',
          question:
            'A node upgrade hangs because a drain never finishes. What is a common cause, and how do you fix it?',
          answer:
            'A PodDisruptionBudget allows no evictions. Typical cases are `minAvailable: 1` with one replica, or a budget on pods that are already unhealthy. Run at least two replicas and use `maxUnavailable: 1`. Set `unhealthyPodEvictionPolicy: AlwaysAllow` for broken pods. `kubectl get pdb` shows the allowed disruptions.',
          points: [
            'The budget allows zero disruptions',
            'A single replica cannot be both protected and drained',
            'Unhealthy pods can block by default',
            'Check allowed disruptions with kubectl get pdb',
          ],
        },
      ],
    },
    {
      id: 'debugging',
      title: 'Reading a pod that is stuck',
      level: 'production',
      gist: 'The status tells you which step failed, and each step has one place that explains it: events, the previous logs or the endpoints.',
      body: [
        'Follow the order in which a pod comes to life: scheduled, image pulled, configuration found, container started, ready. The status names the step where it stopped. `kubectl describe pod` shows the **events**, which are messages from the scheduler and the kubelet. They answer most questions about a container that never ran.',
        '`CrashLoopBackOff` is not a cause. It says the container started, ended, and is waiting before the next try. The wait doubles from 10 seconds up to 5 minutes. The logs you want are from the attempt that died: `kubectl logs --previous`.',
        'Then read the last state in `describe`. `OOMKilled` is memory. Exit code 137 with the reason `Error` often means a failed liveness probe or a missed shutdown. Exit code 0 in a Deployment means that the program finished, which a server should not do.',
        'If the image has no shell, `kubectl debug` adds a temporary container with your tools to the running pod. Before you blame the platform, compare with the last version that worked: `kubectl rollout history`, and a diff of the manifests.',
      ],
      table: {
        columns: ['You see', 'It means', 'Look at'],
        rows: [
          ['`Pending`', 'No node fits, or a volume is missing', 'Events from the scheduler'],
          ['`ImagePullBackOff`', 'Wrong name or tag, or no registry access', 'Events, pull secret'],
          ['`CreateContainerConfigError`', 'A ConfigMap, Secret or key does not exist', 'Events'],
          ['`CrashLoopBackOff`', 'The process keeps ending', '`logs --previous`, exit code'],
          ['Running, `0/1` ready', 'The readiness probe fails', 'Events, probe path and port'],
        ],
      },
      trap: 'Deleting the pod to "restart it" before looking. The events, the previous logs and the exit code go with it. Save them first.',
      checks: [
        {
          id: 'crash-without-logs',
          question:
            'A pod is in `CrashLoopBackOff` and `kubectl logs` shows nothing useful. What next?',
          answer:
            'Use `kubectl logs --previous`, because the current container may have only just started. Then read the last state and exit code in `kubectl describe`: `OOMKilled`, a failed liveness probe, or 127 for a wrong command. If it dies too early, run the image with its command replaced and look around.',
          points: [
            'Logs of the previous container',
            'Last state, reason and exit code',
            'Events about probes',
            'Override the command to investigate',
          ],
        },
        {
          id: 'pending-causes',
          question:
            'Give the main reasons for a pod to stay `Pending`, and say how you tell them apart.',
          answer:
            'Not enough requested CPU or memory on any node, a taint without a toleration, an affinity or spread rule that no node meets, or a volume that is unbound or in another zone. The scheduler writes the reason in the pod’s events with a count of nodes for each one.',
          points: [
            'Requests do not fit',
            'Taints, affinity or spread rules',
            'Unbound or zonal volumes',
            'Scheduler events list the reasons per node',
          ],
        },
      ],
    },
    {
      id: 'stateful-workloads',
      title: 'StatefulSets, volumes and databases',
      level: 'staff',
      gist: 'A StatefulSet gives each pod a fixed name and its own disk. It does not know anything about replication or failover.',
      body: [
        'Pods of a Deployment are interchangeable. A **StatefulSet** gives each one an identity that survives restarts: `db-0`, `db-1`, with a stable DNS name through a headless Service, and a **PersistentVolumeClaim** of its own. By default they start in order and are updated in reverse order.',
        'A claim asks for storage, and a **StorageClass** creates a disk for it. Cloud disks usually belong to one zone, so use `WaitForFirstConsumer`, which picks the zone after the pod is scheduled. `ReadWriteOnce` means one **node** may mount it, not one pod. For one pod there is `ReadWriteOncePod`.',
        'Kubernetes protects identity more than availability. If a node stops answering, its StatefulSet pod is not replaced until the node returns or is removed, because two running copies of `db-0` could corrupt data. Plan for this delay.',
        'What remains is the hard part: electing a leader, replicating, taking backups, upgrading. That is the job of an **operator** for the specific database. Deleting or shrinking a StatefulSet keeps its volumes by default. This is safe, and it costs money until you clean up.',
      ],
      trap: 'Scaling a database StatefulSet from one to three and assuming it is now replicated. You have three separate empty databases with their own disks, unless the software or an operator joins them.',
      checks: [
        {
          id: 'statefulset-node-lost',
          question:
            'A node dies. Deployment pods are back within minutes, but `db-0` hangs in `Terminating`. Why, and what do you do?',
          answer:
            'A StatefulSet promises at most one pod per identity. The control plane cannot tell a dead node from an unreachable one, so it does not start a second `db-0`. First confirm that the machine is really off, then delete the Node object. Forcing the pod while the old one still runs risks two writers.',
          points: [
            'At most one pod per identity',
            'Unreachable is not proof of dead',
            'Confirm, then remove the node',
            'Force deletion can cause split brain',
          ],
        },
        {
          id: 'database-on-kubernetes',
          question: 'Would you run your main Postgres database on Kubernetes?',
          answer:
            'It works with a mature operator that handles failover, backups and upgrades, a team that knows both systems, and storage with known limits. Otherwise a managed database is the better choice, since a StatefulSet gives only identity and disks. I would decide by who will restore it at night and how often we rehearse that.',
          points: [
            'A StatefulSet does not provide failover or backups',
            'Needs an operator and the skills',
            'A managed service is a sound default',
            'Decide on recovery, not on installation',
          ],
        },
      ],
    },
    {
      id: 'access-and-isolation',
      title: 'RBAC, network policy and tenancy',
      level: 'staff',
      gist: 'By default pods can talk to every other pod, and the right to create pods quietly includes most other rights in the namespace.',
      body: [
        '**RBAC** gives verbs on resources to users and service accounts. A `Role` applies in one namespace and a `ClusterRole` can apply everywhere. Rules only add. There is no deny rule, so a grant that is too wide cannot be narrowed by another one.',
        'Some rights are larger than they look. Whoever can create pods in a namespace can mount any Secret there and run as any service account in it. Being able to `list` Secrets shows their contents. So the **namespace** is the smallest useful boundary, and two teams that do not trust each other should not share one.',
        'All pods can reach each other until a **NetworkPolicy** selects them. From then on only what some policy allows gets through. Policies are additive, and for a connection both the sender’s egress and the receiver’s ingress must allow it. They work only if your network plugin enforces them. Without that the API accepts them and nothing changes.',
        'Limit what a pod can do to its node with **Pod Security** admission, using the `restricted` level where possible. Then a stolen token or a broken process has less to work with. Pods that do not call the API should not mount a token: `automountServiceAccountToken: false`.',
      ],
      example: {
        title: 'Deny by default, then allow',
        lang: 'yaml',
        code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: shop
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: shop
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }`,
        note: 'The first policy also blocks DNS, which makes every hostname fail. The second opens it again. After these, add one policy for each connection you know about.',
      },
      trap: 'Giving a CI job `cluster-admin` because one permission was missing. The pipeline then holds the keys to the whole cluster, and anyone who can change a build script has them too.',
      checks: [
        {
          id: 'create-pods-is-powerful',
          question:
            'A developer may create Deployments in a namespace but has no access to Secrets. Can they read a Secret there?',
          answer:
            'Yes. They create a pod that mounts the Secret and prints it. They can also run a pod under any service account in that namespace and use its rights. So treat the right to create workloads as access to everything in the namespace, and separate sensitive workloads into their own.',
          points: [
            'Pods can mount any Secret in the namespace',
            'Pods can use any service account there',
            'The namespace is the real boundary',
          ],
        },
        {
          id: 'network-policy-surprises',
          question:
            'You apply a default-deny network policy. In one cluster everything breaks, in another nothing changes. Explain both.',
          answer:
            'In the first, denying egress also blocks DNS, so names stop resolving. Allow port 53 to the cluster DNS, then the connections you need on both sides. In the second, the network plugin does not enforce policies, so the object is stored and ignored. Test a policy by trying a connection it should block.',
          points: [
            'Default-deny egress blocks DNS',
            'Sender and receiver must both allow',
            'Enforcement depends on the network plugin',
            'Verify with a blocked connection',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The platform is the expensive part, not the cluster',
      detail:
        'Creating a cluster takes minutes. Upgrades several times a year, certificates, network plugins, monitoring and access rules take people. With a few services and one team, a managed container platform is usually the better answer, and saying so in an interview shows more judgment than defending Kubernetes.',
    },
    {
      title: 'Requests are the most valuable numbers in the cluster',
      detail:
        'Scheduling, node count, autoscaling, eviction order and the bill all follow from resource requests, and most teams guess them once and never look again. Comparing requests with measured use every quarter often saves more than any new tool.',
    },
    {
      title: 'Good answers name the component',
      detail:
        '"Kubernetes restarts it" invites a follow-up you may not enjoy. "The kubelet restarts the container on the same node, but if the node is gone the ReplicaSet controller creates a new pod" shows that you know which loop acts, and that is what the interviewer is trying to find out.',
    },
  ],
};
