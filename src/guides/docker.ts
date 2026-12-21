import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'docker',
  reviewed: '2026-12',
  scope: 'Docker Engine 29 with BuildKit and Docker Compose, Linux containers',
  model:
    'A container is a normal Linux process that has been given its own view of the system and a limit on what it may use. An image is the read-only stack of files that process starts from, plus a note saying which command to run. Almost every Docker question is about one of three things: what goes into the files, what the process does as the first process in its own small world, and what survives when it stops.',
  concepts: [
    {
      id: 'containers-vs-vms',
      title: 'What a container really is',
      level: 'core',
      gist: 'A container is a process on the host kernel, fenced in by namespaces and limited by cgroups. It is not a small virtual machine.',
      body: [
        'When you run a container, the host kernel starts an ordinary process with two additions. **Namespaces** decide what it can see: its own process IDs, network interfaces, mounts and hostname. **Control groups**, or cgroups, decide what it can use: memory, CPU time and number of processes. The image supplies the files.',
        'There is no guest operating system. An image based on Debian contains Debian’s files and libraries but not its kernel. Every container on a machine makes system calls to the same host kernel. That is why a container starts about as fast as the program inside it, and why a kernel bug can affect all of them at once.',
        'A **virtual machine** boots its own kernel on virtual hardware. It costs more memory and startup time, and gives a stronger boundary. Many cloud providers use both: your containers run inside a virtual machine that is only yours.',
        'A Linux container needs a Linux kernel. On macOS and Windows, Docker Desktop runs a Linux virtual machine and starts your containers inside it. File sharing with that machine is one reason mounted source code can be slow there.',
      ],
      table: {
        columns: ['', 'Container', 'Virtual machine'],
        rows: [
          ['Kernel', 'Shared with the host', 'Its own'],
          ['What starts', 'One process', 'A whole operating system'],
          ['Isolation', 'Namespaces, cgroups, reduced privileges', 'Virtual hardware'],
          [
            'Good for',
            'Packaging and running your own services',
            'Untrusted code, other operating systems',
          ],
        ],
      },
      trap: 'Calling a container a lightweight VM. It leads to running SSH, cron and several services inside one, and to trusting the boundary with code you would never run on the host.',
      checks: [
        {
          id: 'process-not-vm',
          question:
            'What does the kernel actually do when you start a container, and how does that differ from booting a VM?',
          answer:
            'It starts a process with its own namespaces, so it sees private process IDs, network and mounts, and puts it in a cgroup that caps its memory and CPU. Its root filesystem comes from the image. A VM boots a separate kernel on virtual hardware, which is heavier but isolates better.',
          points: [
            'A normal process on the shared host kernel',
            'Namespaces limit what it sees',
            'Cgroups limit what it uses',
            'A VM has its own kernel',
          ],
        },
        {
          id: 'untrusted-code',
          question:
            'Your product runs code uploaded by customers. Are ordinary containers enough isolation?',
          answer:
            'Not on their own. All containers share the host kernel, so one kernel bug or one bad mount is a way out. For hostile code add a stronger layer: a small VM per tenant or a sandboxed runtime. Then also drop privileges, limit resources and restrict the network.',
          points: [
            'The shared kernel is the attack surface',
            'Use VM-level or sandboxed isolation per tenant',
            'Keep least privilege and resource limits as well',
          ],
        },
      ],
    },
    {
      id: 'images-and-layers',
      title: 'Images, layers and copy-on-write',
      level: 'core',
      gist: 'An image is a stack of read-only layers, and each container adds one thin writable layer that disappears with it.',
      body: [
        'Every instruction that changes files, mainly `RUN`, `COPY` and `ADD`, produces a **layer**: the set of differences from the layer below. Instructions such as `ENV`, `CMD` and `LABEL` change only metadata. Layers are stored once and shared, so ten images built on the same base keep a single copy of it.',
        'A container adds a **writable layer** on top. Reading a file goes down the stack until it is found. The first time you change a file from the image, the whole file is copied up into the writable layer and changed there. This is **copy-on-write**. It makes starting many containers cheap and makes heavy writes, such as a database, slow.',
        'Layers only add. Deleting a file in a later layer hides it, but the bytes stay in the layer that created it. The same goes for a permission change, which copies the file again. So create and clean up in one `RUN`, and set ownership while copying with `COPY --chown`.',
        'Removing the container removes its writable layer. Anything you want to keep belongs in a volume.',
      ],
      example: {
        title: 'Same result, different size',
        lang: 'dockerfile',
        code: `# Larger: the package lists stay in the first layer
RUN apt-get update && apt-get install -y curl
RUN rm -rf /var/lib/apt/lists/*

# Smaller: the lists never reach a finished layer
RUN apt-get update \\
  && apt-get install -y --no-install-recommends curl \\
  && rm -rf /var/lib/apt/lists/*`,
        note: 'Both images look identical from inside. Only the second one is smaller, because a layer is saved when its instruction ends.',
      },
      trap: 'Removing a secret or a large file with a later `RUN rm`. It vanishes from the final filesystem, and anyone who has the image can still read it from the earlier layer.',
      checks: [
        {
          id: 'chown-doubles-size',
          question:
            'A Dockerfile copies 400 MB of files and then runs `RUN chown -R app /app`. The image grows by about 800 MB. Why?',
          answer:
            'A layer stores whole changed files. `COPY` writes the files once, and changing their owner writes every one of them again into a new layer. Use `COPY --chown=app` so they get the right owner in the layer that creates them.',
          points: [
            'Changing metadata copies the file into the new layer',
            'Both layers stay in the image',
            'COPY --chown avoids the second copy',
          ],
        },
        {
          id: 'many-containers-one-image',
          question:
            'You start 50 containers from the same 1 GB image. How much disk do they use, and what makes it grow?',
          answer:
            'One copy of the image, plus whatever each container writes. The read-only layers are shared, and each container has only its own thin writable layer. It grows when containers write files, or change files from the image, because the first change copies the whole file. Container logs also take disk.',
          points: [
            'Image layers are shared',
            'One writable layer per container',
            'Copy-on-write copies whole files',
            'Logs and written data add up',
          ],
        },
      ],
    },
    {
      id: 'build-cache',
      title: 'The build cache',
      level: 'core',
      gist: 'Docker reuses a step if the instruction and its inputs have not changed, and one miss rebuilds every step after it.',
      body: [
        'For each instruction the builder asks whether it already has the result. For `COPY` and `ADD` it compares a checksum of the files being copied. A changed modification time alone does not count. For `RUN` it compares only the text of the command, not what the command would do today.',
        'Once a step misses, every later step runs again. So put what changes rarely at the top and what changes on every commit at the bottom. Copy the dependency manifest, install, and only then copy the source.',
        'Because `RUN` is matched by its text, `RUN apt-get update` can be reused for months and give you old package lists. Join update and install in one instruction, and rebuild regularly with `--pull` and `--no-cache` to pick up security fixes.',
        'A **cache mount** keeps a package manager’s download folder between builds without adding it to the image. When the install step does run again, only new packages are downloaded. A fresh CI machine starts with no cache at all, so export it to a registry with `--cache-to` and import it with `--cache-from`.',
      ],
      example: {
        title: 'Order plus a cache mount',
        lang: 'dockerfile',
        code: `# syntax=docker/dockerfile:1
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build`,
        note: 'Editing a source file rebuilds only the last two steps. Changing the lockfile runs npm ci again, but packages already in the mounted cache are not downloaded a second time.',
      },
      trap: 'Forgetting `.dockerignore`. The `.git` folder, logs and a local `node_modules` are sent with the build and change constantly, so `COPY . .` misses its cache and may overwrite the modules you just installed.',
      checks: [
        {
          id: 'stale-apt-update',
          question:
            'A Dockerfile has `RUN apt-get update` on one line and `RUN apt-get install -y curl` on the next. You add a package to the second line and get an old version or a 404. Why?',
          answer:
            'The first line has not changed, so Docker reuses its cached layer with old package lists. Only the install runs, against lists that no longer match the mirror. Put both commands in one `RUN`, so that changing the packages also refreshes the lists.',
          points: [
            'RUN is cached by its command text',
            'The update layer was reused',
            'Combine update and install in one instruction',
          ],
        },
        {
          id: 'slow-ci-builds',
          question:
            'Builds take 30 seconds on your laptop and 9 minutes in CI with the same Dockerfile. What is the likely cause?',
          answer:
            'The laptop has a warm layer cache and the CI runner starts empty, so every step runs. Export the cache to a registry or the CI cache with `--cache-to` and load it with `--cache-from`. Then check the instruction order, so that a source change does not reinstall dependencies.',
          points: [
            'Fresh runners have no local cache',
            'Use an external cache',
            'Order still decides how much of it is reused',
          ],
        },
      ],
    },
    {
      id: 'entrypoint-and-cmd',
      title: 'ENTRYPOINT, CMD and the exec form',
      level: 'core',
      gist: 'ENTRYPOINT is the program, CMD is its default arguments, and the JSON form runs it without a shell in between.',
      body: [
        'What you type after the image name in `docker run` replaces `CMD`. It does not replace `ENTRYPOINT`, which needs the `--entrypoint` flag. With both set in their JSON form, Docker joins them: the entrypoint first, then the command as its arguments.',
        'So use `CMD` alone for a normal service that people may want to override with a shell. Use `ENTRYPOINT` plus `CMD` when the image should behave like one tool, with `CMD` holding the default flags.',
        'Each can be written two ways. The **exec form**, `["node", "server.js"]`, starts the program directly. The **shell form**, `node server.js`, runs it as `/bin/sh -c "node server.js"`. A shell gives you variable expansion and `&&`. For anything beyond one simple command it stays as the main process, and it does not pass signals on to your program.',
        'An entrypoint script is the usual place for setup work. End it with `exec "$@"`, which replaces the shell with the real command.',
      ],
      example: {
        title: 'What runs?',
        lang: 'dockerfile',
        code: `FROM alpine:3.23
ENTRYPOINT ["echo", "hello"]
CMD ["world"]

# docker run demo          runs: echo hello world
# docker run demo docker   runs: echo hello docker`,
        note: 'The argument replaced CMD and left ENTRYPOINT alone. If ENTRYPOINT were in shell form, both CMD and your argument would be ignored.',
      },
      trap: 'Writing `ENTRYPOINT npm start` in shell form and then wondering why arguments to `docker run` do nothing. Now there may also be two processes, a shell and npm, between `docker stop` and your server.',
      checks: [
        {
          id: 'predict-command',
          question:
            'An image has `ENTRYPOINT ["python", "manage.py"]` and `CMD ["runserver"]`. What does `docker run app migrate` execute, and how would you open a shell instead?',
          answer:
            'It runs `python manage.py migrate`. The argument replaces `CMD` and is appended to the entrypoint. To get a shell, override the entrypoint: `docker run -it --entrypoint sh app`.',
          points: [
            'Arguments replace CMD, not ENTRYPOINT',
            'Exec forms are joined',
            '--entrypoint overrides the program',
          ],
        },
        {
          id: 'shell-form-cost',
          question:
            'What do you lose by writing `CMD node server.js` instead of `CMD ["node", "server.js"]`?',
          answer:
            'The first form runs through `/bin/sh -c`, so the shell can be the main process. It does not forward `SIGTERM`, and the app misses its chance to shut down cleanly. It also needs a shell in the image, which minimal images do not have. You gain variable expansion.',
          points: [
            'Shell form wraps the command in sh -c',
            'Signals may not reach the app',
            'Fails in images without a shell',
            'Only the shell form expands variables',
          ],
        },
      ],
    },
    {
      id: 'volumes-and-mounts',
      title: 'Volumes, bind mounts and tmpfs',
      level: 'core',
      gist: 'A volume is storage Docker manages, a bind mount is a folder from your host, and both outlive the container.',
      body: [
        'A **named volume** lives in a directory Docker looks after. It is the right home for database files, because writes skip the copy-on-write layer and the data stays when you replace the container. A **bind mount** maps a path on the host into the container, which suits source code during development. A **tmpfs mount** keeps files in memory only.',
        'A mount covers what was there. If you mount a folder over `/app`, the image’s own `/app` is hidden for as long as the mount exists.',
        'There is one exception that surprises people. The first time an **empty** named volume is mounted over a folder that has files, Docker copies those files into the volume. It never does so again. After that the volume wins, even when a newer image has newer files in that path.',
        'File ownership is by number. A process running as user ID 1000 in the container touches the host folder as user ID 1000, whatever that user is called on either side.',
      ],
      table: {
        columns: ['', 'Named volume', 'Bind mount', 'tmpfs'],
        rows: [
          ['Lives in', 'Docker’s storage area', 'A host path you choose', 'Memory'],
          ['Survives the container', 'Yes', 'Yes', 'No'],
          ['Filled from the image', 'Once, if empty', 'Never', 'Never'],
          [
            'Typical use',
            'Databases, uploads',
            'Source code, config files',
            'Scratch files, secrets',
          ],
        ],
      },
      trap: 'Leaving out the volume because the data "was still there" after a restart. `docker restart` keeps the same container and its writable layer. Removing the container, or replacing it on an upgrade, does not.',
      checks: [
        {
          id: 'missing-node-modules',
          question:
            'The image works, but with `-v ./:/app` in development you get "Cannot find module". The Dockerfile ran `npm ci`. What happened?',
          answer:
            'The bind mount covers `/app`, so the `node_modules` installed in the image is hidden by your host folder, which has none. Mount only the source directory, or put a separate volume on `/app/node_modules`. That volume then goes stale when dependencies change, so recreate it.',
          points: [
            'A mount hides the image’s files',
            'Mount a narrower path or add a volume for node_modules',
            'That volume keeps old modules until recreated',
          ],
        },
        {
          id: 'anonymous-volume-data',
          question:
            'Postgres was started with `docker run` and no volume flag. Restarts were fine, but after replacing the container the database is empty. Where did the data go?',
          answer:
            'The Postgres image declares a volume, so Docker put the data in an anonymous volume with a random name. The new container got a new, empty one. The old volume may still exist, so look with `docker volume ls`. Without such a declaration the data would have been in the writable layer and deleted. Use a named volume.',
          points: [
            'An anonymous volume is not reused by the next container',
            'A restart keeps the container, an upgrade replaces it',
            'Use a named volume for the data directory',
          ],
        },
      ],
    },
    {
      id: 'networking',
      title: 'Networking and published ports',
      level: 'core',
      gist: 'Each container has its own network interface and its own localhost, and nothing outside reaches it until you publish a port.',
      body: [
        'By default a container joins a **bridge network**, a virtual switch on the host. Containers on the same bridge can reach each other on any port. Traffic going out is given the host’s address.',
        'Networks you create yourself have built-in DNS, so `api` can connect to `db:5432` by container name. The default network named `bridge` does not do this. Compose creates a network for each project, which is why service names work there.',
        '**Publishing** with `-p 8080:80` forwards host port 8080 to container port 80. The host side listens on every address unless you say otherwise. Use `-p 127.0.0.1:8080:80` for something only you should reach. `EXPOSE` publishes nothing. It documents which port the image uses.',
        '`localhost` inside a container means that container. The program must also listen on `0.0.0.0`. If it listens on `127.0.0.1`, forwarded traffic arrives on another interface and never reaches it.',
      ],
      example: {
        title: 'Reach a neighbour by name',
        lang: 'sh',
        code: `docker network create shop
docker run -d --name db --network shop -e POSTGRES_PASSWORD=dev postgres:18
docker run -d --name api --network shop -p 127.0.0.1:8080:3000 \\
  -e DATABASE_URL=postgres://postgres:dev@db:5432/postgres my-api`,
        note: 'The database has no published port, and the api still reaches it, because they share a network. Only the api is visible, and only from this machine.',
      },
      trap: 'Trusting `ufw` to hide a published port. Docker forwards the traffic with its own firewall rules before it reaches the chains `ufw` manages, so a database published with `-p 5432:5432` can be open to the internet.',
      checks: [
        {
          id: 'localhost-refused',
          question:
            'Your API container gets "connection refused" for `localhost:5432`, though Postgres runs in another container. Why?',
          answer:
            '`localhost` is the API container itself, and nothing listens on 5432 there. Put both on the same user-defined network and connect to the database by its container or service name. The database does not need a published port for this.',
          points: [
            'Each container has its own loopback interface',
            'Use a shared user-defined network',
            'Connect by name on the container port',
          ],
        },
        {
          id: 'published-unreachable',
          question:
            'You published `-p 3000:3000` and the app logs "listening on 127.0.0.1:3000", but the browser cannot connect. What is wrong?',
          answer:
            'The app accepts connections only from inside its own container. Forwarded traffic arrives on the container’s network interface, not on loopback. Bind the server to `0.0.0.0`, and limit exposure on the host side with `-p 127.0.0.1:3000:3000` if you need to.',
          points: [
            'The app is bound to loopback',
            'Published traffic arrives on another interface',
            'Listen on 0.0.0.0 in the container',
          ],
        },
      ],
    },
    {
      id: 'multi-stage-and-base',
      title: 'Multi-stage builds and base images',
      level: 'production',
      gist: 'Build in one stage with every tool you need, then copy only the result into a small final stage.',
      body: [
        'Each `FROM` starts a new **stage**. Only the last stage becomes the image. `COPY --from=build` brings over the files you name, so compilers, source code and package caches stay behind. BuildKit builds independent stages in parallel and skips a stage that the target does not use.',
        'A smaller image pulls faster and has less in it to patch or to help an attacker. The final base is a trade-off. A `slim` Debian image has a shell, a package manager and glibc. Alpine is smaller but uses **musl** instead of glibc, and some prebuilt native modules do not support it. A **distroless** image has the runtime and no shell or package manager.',
        'The build stage and the final stage must agree. A binary linked against glibc does not start on Alpine or on `scratch`, and the error is a misleading "no such file or directory" that refers to the missing loader.',
        'Stages are also useful during development. `docker build --target test` stops at a test stage in the same file, so local and CI builds do not drift apart.',
      ],
      example: {
        title: 'Compiler in, binary out',
        lang: 'dockerfile',
        code: `# syntax=docker/dockerfile:1
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/api /api
ENTRYPOINT ["/api"]`,
        note: 'CGO_ENABLED=0 makes a static binary, so a base without libc can run it. The Go toolchain and the source are not in the final image.',
      },
      trap: 'Choosing the smallest base first and debugging it later. Alpine with a Python or Node project that has native modules can mean compiling them from source, which is slower than the megabytes were worth.',
      checks: [
        {
          id: 'binary-not-found',
          question:
            'The final stage contains `/app/server`, you can see the file, and the container fails with "no such file or directory". What is going on?',
          answer:
            'The missing file is usually the dynamic loader, not the program. The binary was linked against glibc in the build stage and the final base has musl or no libc. Build a static binary, or use a final base with the same libc as the build stage.',
          points: [
            'The error is about the loader or a library',
            'glibc and musl are not interchangeable',
            'Link statically or match the bases',
          ],
        },
        {
          id: 'shrink-image',
          question: 'A Node service image is 1.6 GB. How do you bring it down, and in what order?',
          answer:
            'Look first, with `docker history`, at which layers are big. Then use a multi-stage build so dev dependencies and build tools stay behind, switch to a slim base, and add a `.dockerignore`. Clean package caches in the instruction that creates them. Consider distroless last.',
          points: [
            'Measure layers before changing anything',
            'Multi-stage without dev dependencies',
            'Slimmer base',
            'Ignore file and in-layer cleanup',
          ],
        },
      ],
    },
    {
      id: 'pid-one',
      title: 'PID 1, signals and shutdown',
      level: 'production',
      gist: 'Your program is the first process in its own process tree, and the kernel does not give that process default signal handling.',
      body: [
        '`docker stop` sends `SIGTERM` to process ID 1 in the container, waits 10 seconds by default, and then sends `SIGKILL`. A clean stop therefore depends on two things: the signal reaches your program, and your program handles it.',
        'The first process in a PID namespace is treated specially. On a normal machine, a program with no handler for `SIGTERM` is ended by the kernel. For PID 1 the kernel drops a signal that has no handler. The same binary that stops at once on your laptop ignores the signal in a container.',
        'PID 1 has a second job. When a process exits, its parent must collect its exit status, and orphans are handed to PID 1. A program that starts child processes and never collects them leaves **zombies** behind. `docker run --init` puts a tiny init process first, which forwards signals and collects children.',
        'A proper handler stops accepting new work, finishes what is in flight, closes connections and exits. If that needs more than 10 seconds, raise `--stop-timeout`.',
      ],
      example: {
        title: 'A shutdown handler',
        lang: 'js',
        code: `import { createServer } from 'node:http';

const server = createServer((req, res) => res.end('ok'));
server.listen(3000, '0.0.0.0');

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
});`,
        note: 'close stops new connections and waits for open requests. The timer gives up after 8 seconds, before Docker would kill the process at 10.',
      },
      trap: 'Starting the app with `npm start` or a wrapper script. The wrapper is PID 1, your server is its child, and the signal may never be passed down. Run the program directly, or end the script with `exec`.',
      checks: [
        {
          id: 'pid1-default-signals',
          question:
            'A program with no signal handling stops instantly on Ctrl+C on your laptop, but ignores `SIGTERM` as PID 1 in a container. Why?',
          answer:
            'Outside a container the kernel applies the default action, which ends the process. For PID 1 of a namespace the kernel only delivers signals that have a handler installed, so an unhandled `SIGTERM` is dropped. Add a handler, or run with `--init` so your program is not PID 1.',
          points: [
            'PID 1 gets no default signal action',
            'Unhandled SIGTERM is ignored',
            'SIGKILL from outside still works',
            'Handle it or use an init process',
          ],
        },
        {
          id: 'when-init',
          question: 'What does `docker run --init` add, and which containers need it?',
          answer:
            'It starts a small init process as PID 1, which runs your program as a child, forwards signals to it and collects finished processes. It helps when the program launches subprocesses, such as a browser or shell commands, or cannot handle being PID 1. A single process with proper handlers does not need it.',
          points: [
            'Small init becomes PID 1',
            'Forwards signals',
            'Reaps zombie processes',
            'Useful when the app spawns children',
          ],
        },
      ],
    },
    {
      id: 'resource-limits',
      title: 'Memory and CPU limits',
      level: 'production',
      gist: 'Going over a memory limit gets a process killed, while reaching a CPU limit only makes it wait.',
      body: [
        'By default a container may use everything the host has. `--memory` sets a hard cap. When the container goes over it and the kernel cannot free enough memory, the **OOM killer** ends a process in that container. There is no exception to catch and nothing in your own logs. If it was the main process, the container stops with exit code 137, and `docker inspect` shows `OOMKilled: true`.',
        'CPU can be taken back, so the limit works differently. `--cpus=1.5` allows 150 ms of CPU time in each 100 ms period, added up over all cores. A process with many threads can spend that early in the period and then stands still until the next one. This is **throttling**, and it shows up as slow requests while average CPU looks low.',
        'A runtime needs to know its limit. Tools such as `free` read the host’s numbers. Set the heap below the container limit, not equal to it, because threads, buffers and native libraries need memory too.',
        'Set limits on shared hosts in any case. One leaking container without a cap makes the host run out, and the kernel may then kill something unrelated.',
      ],
      example: {
        title: 'A limit and a heap that fits in it',
        lang: 'sh',
        code: `docker run -d --name api \\
  --memory=512m --memory-swap=512m --cpus=1 \\
  my-api node --max-old-space-size=384 server.js

docker stats api
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' api`,
        note: 'Setting memory-swap to the same value as memory turns swap off. The 384 MB heap leaves room for the rest of the process.',
      },
      trap: 'Reading "exit code 137" as "out of memory". It means the process received `SIGKILL`. A stop that timed out gives the same number, so check `OOMKilled` before you raise the limit.',
      checks: [
        {
          id: 'cpu-vs-memory-limit',
          question:
            'What is the difference between hitting a CPU limit and hitting a memory limit?',
          answer:
            'CPU time can be rationed, so the kernel pauses the container until the next period and it runs slower. Memory in use cannot be taken back, so when the limit is passed the kernel kills a process, usually with exit code 137. One looks like latency, the other like a sudden restart.',
          points: [
            'CPU limit means throttling',
            'Memory limit means an OOM kill',
            'Latency versus a crash with no log line',
          ],
        },
        {
          id: 'heap-equals-limit',
          question:
            'A Java or Node service has a 1 GB container limit and a 1 GB heap. It is killed under load with no error in its log. Explain.',
          answer:
            'The heap is only part of the process. Thread stacks, buffers, compiled code and native libraries also count toward the limit, so the total passes 1 GB before the heap is full. The kernel then sends `SIGKILL`, which cannot be logged. Make the heap smaller than the limit and confirm with `OOMKilled`.',
          points: [
            'The limit covers the whole process, not the heap',
            'SIGKILL leaves no application log',
            'Leave headroom above the heap',
          ],
        },
      ],
    },
    {
      id: 'secrets-and-config',
      title: 'Secrets and configuration',
      level: 'production',
      gist: 'Anything written into an image can be read by everyone who can pull it, so secrets are mounted for a moment and never stored.',
      body: [
        'One image should run unchanged in every environment, so configuration comes from outside: environment variables, mounted files or a secret store. If the staging address is built into the image, you are no longer testing what you ship.',
        'Build arguments are not a safe place for a token. `ARG` values can show up in `docker history` and in build attestations, and `ENV` values are part of the image’s metadata. A file you copy in and delete later stays in its layer.',
        'A **secret mount** makes a file or variable available to one `RUN` instruction and leaves nothing in the image or the cache. You pass it with `docker build --secret`.',
        'At run time an environment variable is easy but leaks easily: it appears in `docker inspect`, in child processes and in many crash reports. A file under `/run/secrets` is easier to protect. Compose supports this directly, and many official images accept a `_FILE` variant of a variable, such as `POSTGRES_PASSWORD_FILE`.',
      ],
      example: {
        title: 'A private registry token',
        lang: 'dockerfile',
        code: `# syntax=docker/dockerfile:1
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci

# docker build --secret id=npm_token,env=NPM_TOKEN .`,
        note: 'The .npmrc file refers to the NPM_TOKEN variable and holds no value. The token exists only while this RUN executes and is in no layer.',
      },
      trap: 'Believing a secret is gone because it is not visible in the running container. Check with `docker history --no-trunc`, and if a secret was ever built in, change the secret. Deleting the tag does not take back copies already pulled.',
      checks: [
        {
          id: 'token-during-build',
          question:
            'Your build needs a private registry token. Why not pass it with `--build-arg`, and what do you do instead?',
          answer:
            'Build arguments can be read from the image history and from build provenance, so anyone who can pull the image may recover the token. Use `RUN --mount=type=secret` with `docker build --secret`. It exists only during that instruction and is not stored in a layer or the cache.',
          points: [
            'ARG values can be recovered',
            'A secret mount lives for one RUN',
            'Rotate the token if it already leaked',
          ],
        },
        {
          id: 'env-or-file-secrets',
          question: 'Runtime secrets: environment variables or mounted files? Give the trade-off.',
          answer:
            'Variables are simple and supported everywhere, but they are visible in `docker inspect`, inherited by child processes and often printed in crash dumps. Files can have permissions, can be kept in memory and can be replaced without a new container. Prefer files for real credentials, if the application can read them.',
          points: [
            'Variables leak through inspect, children and logs',
            'Files allow permissions and rotation',
            'The app has to support reading a file',
          ],
        },
      ],
    },
    {
      id: 'compose',
      title: 'Compose and startup order',
      level: 'production',
      gist: 'Compose describes a set of containers in one file and starts them on a shared network, on one machine.',
      body: [
        'A Compose file lists services, networks and volumes. `docker compose up` compares the file with what is running and recreates only the services whose definition changed. Each project gets its own network where the service name is the hostname.',
        '`depends_on` controls start order. In its short form Compose waits until the other container is **running**, not until it is ready. A database can be running for several seconds before it accepts connections.',
        'To wait for readiness, give the dependency a `healthcheck` and use `condition: service_healthy`. For a migration that must finish first, use `service_completed_successfully`. This only helps at startup. Your application must still retry, because the database can also restart later.',
        'Compose runs on a single host. It has restart policies, but it does not move containers to another machine or replace them gradually without downtime. That is the point where people move to an orchestrator or a managed platform.',
      ],
      example: {
        title: 'Wait until the database answers',
        lang: 'yaml',
        code: `services:
  api:
    build: .
    ports: ["127.0.0.1:8080:3000"]
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    volumes: ["db-data:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10
secrets:
  db_password:
    file: ./db_password.txt
volumes:
  db-data:`,
        note: 'The api container is created only after pg_isready succeeds. The password is a file, so it is not in docker inspect.',
      },
      trap: 'Adding `sleep 10` to the start command. It is too long on a fast machine and too short on a busy one, and it hides the fact that the app cannot survive a database restart.',
      checks: [
        {
          id: 'depends-on-not-enough',
          question:
            'The API has `depends_on: [db]` and still crashes at startup because the database refuses connections. Why, and what is the proper fix?',
          answer:
            'The short form waits only for the container to start, not for the database to accept connections. Add a health check to the database and depend on `condition: service_healthy`. Also make the API retry with a delay, because the database can go away at any later time.',
          points: [
            'Started is not the same as ready',
            'healthcheck plus service_healthy',
            'The application still has to retry',
          ],
        },
        {
          id: 'compose-in-production',
          question: 'Would you run Compose in production?',
          answer:
            'For one server with modest uptime needs, yes: it is simple and the file documents the system. It does not spread containers over machines, survive the loss of the host or roll out gradually. When you need those, use a managed container platform or Kubernetes.',
          points: [
            'Fine on a single host',
            'No failover to another machine',
            'No built-in gradual rollout',
            'Name the point where you would move',
          ],
        },
      ],
    },
    {
      id: 'debugging-exits',
      title: 'Debugging a container that exits',
      level: 'production',
      gist: 'A container lives as long as its main process, so start with the exit code, then the logs, then a shell in the same image.',
      body: [
        'When PID 1 ends, the container ends. That is why a container running a server started in the background exits at once: the script finished. Run the server in the foreground.',
        'The **exit code** narrows it down. 125 comes from Docker itself, such as a bad flag. 126 means the command was found but cannot be executed. 127 means it was not found. Above 128 usually means a signal: 137 is `SIGKILL`, 139 a segmentation fault, 143 `SIGTERM`. Anything else is your program’s own code, and 0 means it finished normally.',
        '`docker logs` shows what the process wrote to standard output and error, also after it stopped. An application that logs only to a file shows nothing there. `docker inspect` shows the real command, mounts, variables and state.',
        'If the container dies too quickly for `docker exec`, start the same image with a shell: `docker run -it --entrypoint sh image`. If the image has no shell, join a running container from another one that has tools.',
      ],
      example: {
        title: 'A short investigation',
        lang: 'sh',
        code: `docker ps -a --filter name=api
docker logs --tail 50 api
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.State.Error}}' api
docker inspect -f '{{json .Config.Entrypoint}} {{json .Config.Cmd}}' api

# The image has no shell: bring one along
docker run -it --rm --pid=container:api --network=container:api alpine sh`,
        note: 'The last command shares the process and network namespaces of the running container, so you can list its processes and test its ports with tools the image does not have.',
      },
      trap: 'Setting `--restart=always` to make the problem go away. The container now loops, each restart buries the first error in the log, and monitoring reports that it is up.',
      checks: [
        {
          id: 'exits-immediately',
          question:
            '`docker run -d my-image` returns an ID, but `docker ps` shows nothing. How do you find out why?',
          answer:
            'Run `docker ps -a` to see the exit code, then `docker logs`. Code 0 means the main process simply finished, often because it started the server in the background. 126 or 127 points to the command, and 137 to a kill. If nothing is clear, start the image with a shell and run the command by hand.',
          points: [
            'docker ps -a and the exit code',
            'docker logs works on stopped containers',
            'The container ends when PID 1 ends',
            'Override the entrypoint to look inside',
          ],
        },
        {
          id: 'debug-without-shell',
          question:
            'A distroless container misbehaves in staging and `docker exec -it api sh` fails. What do you do?',
          answer:
            'There is no shell to start. Run a second container with your tools and attach it to the namespaces of the first with `--pid=container:api` and `--network=container:api`. You can then inspect processes and connections. Distroless also offers debug tags for local work. Do not add a shell to the production image.',
          points: [
            'No shell in the image by design',
            'Share PID and network namespaces from a tools container',
            'Keep the production image unchanged',
          ],
        },
      ],
    },
    {
      id: 'containers-as-boundary',
      title: 'Hardening: what root in a container can do',
      level: 'staff',
      gist: 'Unless you change it, root in the container is the same user ID as root on the host, held back only by what the kernel removes.',
      body: [
        'Docker starts containers with a short list of **capabilities**, the pieces root’s power is divided into, and with a **seccomp** profile that blocks risky system calls. This holds root back, but it is still user ID 0. If it gets out through a kernel bug or a writable host mount, it is root on the host.',
        'So remove steps an attacker needs. Run as a normal user with `USER`. Drop all capabilities and add back only what you need. Set `no-new-privileges`, so a setuid program cannot raise rights. Make the root filesystem read-only and give scratch space a tmpfs. Limit memory and the number of processes.',
        'Some options cancel all of that. `--privileged` turns the protections off. Mounting `/var/run/docker.sock` hands over the Docker daemon, and whoever controls the daemon can start a container that mounts the host’s disk. Being in the `docker` group on a server is the same as having root.',
        '**User namespaces** and **rootless mode** go further. They map root in the container to an unprivileged user on the host, so an escape gains very little.',
      ],
      example: {
        title: 'A locked-down run',
        lang: 'sh',
        code: `docker run -d --name api \\
  --user 10001:10001 \\
  --cap-drop ALL \\
  --security-opt no-new-privileges \\
  --read-only --tmpfs /tmp \\
  --memory=512m --pids-limit=200 \\
  my-api`,
        note: 'Try this on a web service early. The usual surprises are a cache or pid folder that needs its own tmpfs, and files in the image that only root can read.',
      },
      trap: 'Mounting the Docker socket into a CI job or a dashboard "read-only". The flag protects the socket file, not the API behind it, so the container can still ask the daemon for anything.',
      checks: [
        {
          id: 'docker-socket',
          question:
            'A tool asks you to mount `/var/run/docker.sock`. Why is that a security decision, and what are the options?',
          answer:
            'The socket is full control of the daemon, which runs as root. The tool, or anyone who breaks into it, can start a container with the host’s root folder mounted. Alternatives are a proxy that allows only a few API calls, a builder that needs no daemon, or rootless Docker on a separate machine.',
          points: [
            'Access to the socket equals root on the host',
            'A read-only mount does not help',
            'Restrict with a proxy, daemonless build or isolated host',
          ],
        },
        {
          id: 'root-in-container-risk',
          question:
            'If a container is isolated anyway, why does it matter that the process runs as root?',
          answer:
            'Without user namespaces it is the same user ID 0 as on the host, limited only by reduced capabilities and system call filters. A kernel bug or a writable host mount turns it into real root. A normal user makes the same bug far less useful and also protects the files in the container.',
          points: [
            'Same UID 0 unless it is remapped',
            'Isolation can fail through bugs or mounts',
            'Non-root adds a second barrier',
          ],
        },
      ],
    },
    {
      id: 'tags-digests-platforms',
      title: 'Tags, digests and multi-platform images',
      level: 'staff',
      gist: 'A tag is a label that can be moved, a digest is the hash of the content, and one tag can stand for several CPU architectures.',
      body: [
        'A **tag** such as `api:1.4` is a pointer in a registry. Anyone with push rights can move it, so two machines that pull the same tag on different days can run different code. A **digest**, `api@sha256:…`, is the hash of the content. It always means the same bytes.',
        'Deploy by digest, or by tags your process never reuses. Build **once**, test that image, and promote the same digest from staging to production. If you rebuild for production you ship something nobody tested, because base images and packages can change between the two builds.',
        'Pinning has a price: a pinned base image gets no security fixes until you update it. Let a bot open a pull request when the tag moves, so that an update is a reviewed change and not a surprise.',
        'A **multi-platform** image is an index that points to one image per architecture, and each host pulls its own. You build it by emulating the other CPU, which needs no changes but is slow, by cross-compiling, or on native machines for each platform.',
      ],
      example: {
        title: 'Cross-compile instead of emulating',
        lang: 'dockerfile',
        code: `# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:1.27 AS build
ARG TARGETOS TARGETARCH
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/api /api
ENTRYPOINT ["/api"]

# docker buildx build --platform linux/amd64,linux/arm64 -t example/api:1.4 --push .`,
        note: 'The first stage always runs on the builder’s own CPU, so the compiler runs at full speed and only its output differs per platform.',
      },
      trap: 'Rolling back by redeploying the previous tag when that tag has been overwritten. You get the broken image again. Record the digest of every release.',
      checks: [
        {
          id: 'same-tag-two-versions',
          question:
            'Two servers run `api:stable`, and only one of them has the bug. How can that be, and how do you prevent it?',
          answer:
            'The tag was moved between the two pulls, or one server is using its older local copy. Compare the digests with `docker inspect`. Deploy by digest or by a unique tag for each build, so that equal references always mean equal content.',
          points: [
            'Tags are mutable pointers',
            'A local copy is not refreshed by itself',
            'Compare digests',
            'Deploy immutable references',
          ],
        },
        {
          id: 'exec-format-error',
          question:
            'An image built on an Apple silicon laptop fails on the server with "exec format error". Why, and what are the ways to fix it?',
          answer:
            'The laptop built an arm64 image and the server is amd64, so the kernel cannot run the binary. Build with `--platform linux/amd64`, or for both platforms and push an index. Emulation is the easiest and slow, cross-compiling or native builders are fast. Building in CI avoids the surprise.',
          points: [
            'Wrong CPU architecture',
            'Containers do not translate instructions',
            'Build for the target or for several platforms',
            'Emulation versus cross-compiling versus native builders',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'Most "Docker problems" are Linux problems',
      detail:
        'File permissions, signals, DNS and memory accounting behave as Linux defines them. When a container puzzles you, ask what the same process would do on a bare server, then add the one thing Docker changed. That usually finds the cause sooner than searching for the Docker error.',
    },
    {
      title: 'Build time is a team cost, so treat the Dockerfile as code',
      detail:
        'A build that takes eight minutes changes how people work: they batch changes and skip the pipeline. Putting the lockfile above the source and giving CI a cache is often an afternoon of work, and everyone on the team gets it back every day.',
    },
    {
      title: 'Interviewers follow the signal',
      detail:
        'A favourite chain of questions starts with "why does it take ten seconds to stop?" and goes on through the shell form, PID 1, handlers and draining requests. If you can tell that story from start to end, you have shown more than a list of commands would.',
    },
  ],
};
