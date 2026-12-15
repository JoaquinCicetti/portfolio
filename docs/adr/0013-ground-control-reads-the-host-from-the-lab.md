# 0013. Ground control reads the host from inside the lab container

Status: accepted (2026-12-11)

## Context

The admin could switch projects on and off, but said nothing about the machine they run on or about the services that are not projects: Coolify itself, the lab and the static host. Checking them meant an SSH session. A monitoring stack (Prometheus, Netdata, Coolify Sentinel) is more to run and back up than one VM with a dozen sites needs.

## Decision

- The lab server reads the instance itself. A container without resource limits sees the host's `/proc`, so processor times, load, uptime and `/proc/meminfo` are the host's. Disk is the filesystem behind `DATA_DIR`, a Docker volume on the host's root disk.
- Memory in use is `MemTotal - MemAvailable`, so the page cache does not count as used.
- A sampler takes a reading every 5 s and keeps the last 180 in memory (15 minutes). Nothing is written to disk.
- Services are: Coolify (up when its API answers, with the response time), every server, database and application as the Coolify API lists it, and every static project in the registry, probed over its public address. The model server and the vector database are Coolify applications, so they are in that list.
- A server reads `running` when Coolify can reach and use it, `degraded` when it is reachable but not usable, and `stopped` when it is not reachable.
- A static project that is switched off reads `offline`. One that is switched on but does not answer reads `degraded`.
- `GET /api/admin/vitals` returns all of it behind the admin session. The admin opens on this view.

## Consequences

- History is lost when the lab restarts, and there is none from before the page was opened beyond 15 minutes.
- Nothing alerts. Ground control only shows a problem to someone looking at it.
- If the lab container is ever given a memory or processor limit, the readings stay those of the host.
- Per-container usage is not shown for the lab VM. That needs the Docker socket, which the lab does not mount. The `ai` VM's is read through a proxy (ADR-0024).
- If the lab's Coolify token cannot read servers or databases, those rows are left out and the rest still shows.
- Coolify's own database, proxy and realtime containers are not listed one by one; they show only through Coolify answering or not.
- With the mock client the apps are stand-ins, and the instance readings are the development machine.
