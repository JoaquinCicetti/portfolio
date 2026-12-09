# 0001. Self-host on Oracle Always Free with Coolify under our own UI

Status: accepted (2026-12-09)

## Context
find-joaqui outgrew Vercel Hobby: Blob storage (~414 MB of originals) and the image optimizer quota. More projects are coming. Free object storage (R2) solves storage only. Oracle Always Free offers 4 ARM cores, 24 GB RAM, 200 GB disk and 10 TB egress per month.

## Decision
- Run everything on one Oracle Ampere A1 VM.
- Use Coolify to build and run containers from git.
- Build our own lab UI (showcase + admin) on Coolify's API instead of exposing Coolify's UI as the product.

## Consequences
- We operate the box: updates, backups, capacity.
- The account is upgraded to Pay-As-You-Go so idle free instances are not reclaimed.
- The lab must work without Coolify for local development, so the server ships a mock client.
