# 0024. Ground control reads the ai VM through a read-only Docker proxy

Status: proposed (2026-12-15). Not applied yet.

## Context

Ground control shows the lab VM's load from its own `/proc` (ADR-0013) and only a status for everything else. The `ai` VM runs the model server, the databases and the apps that need them (ADR-0020), and nothing showed how loaded it was or which service held its memory.

## Alternatives

- Mount the Docker socket in the lab. The lab is a public web app; the socket is root on the host.
- A metrics stack (node-exporter, cAdvisor, Prometheus). More to run than one page needs, on a machine with two cores.
- Coolify Sentinel. Its readings are not in the public API.
- SSH from the lab to the `ai` VM. A private key inside a public app.

## Decision

- `infra/coolify/ai-stats.sh` runs `tecnativa/docker-socket-proxy` on the `ai` VM with only `CONTAINERS` and `INFO` allowed. It answers `GET` requests and refuses anything that changes a container.
- It listens on the VM's private address, port 2375, open only to the lab subnet.
- The lab reads `AI_DOCKER_URL` and `AI_MODELS_URL`. For each running container it takes one stats reading: processor share of the host, and memory without the file cache.
- A container is matched to a Coolify application or database by its name, which starts with the resource's uuid.
- The `ai` VM's totals are the sum of its containers over the machine's cores and memory.
- The model server's `/api/ps` gives the models held in memory.
- Readings are taken when someone opens ground control and kept for 10 s. There is no history for this machine.

## Consequences

- `tofu apply` is needed once, for the port.
- The proxy is started with `docker run`, outside Coolify, so Coolify does not list or restart it. Docker restarts it after a reboot.
- Anything on the lab VM can list the `ai` VM's containers, with their environment variables. The proxy cannot start, stop or change them.
- Memory outside containers (the system, Docker itself) is not counted, so the total reads lower than the machine's real use.
- One reading takes about a second per container, in parallel.
- Without the two variables the panel is hidden and ground control is as before.
- Only the `ai` VM gets this. Services on the lab VM still show a status only.
