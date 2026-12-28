# Architecture decision records

One file per decision: context, decision, consequences. Never edit an accepted ADR; supersede it with a new one.

| #                                                          | Decision                                                          |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| [0001](0001-self-host-on-oracle-with-coolify.md)           | Self-host on Oracle Always Free with Coolify under our own UI     |
| [0002](0002-infra-as-code-with-opentofu.md)                | Infra as code with OpenTofu; the VM is never recreated implicitly |
| [0003](0003-cloudflare-in-front-of-the-origin.md)          | Cloudflare in front; origin reachable only from Cloudflare        |
| [0004](0004-one-shared-static-host.md)                     | One shared container for every static site                        |
| [0005](0005-registry-seed-plus-overrides.md)               | Project registry: git seed plus runtime overrides                 |
| [0006](0006-coolify-dashboard-behind-ssh.md)               | Coolify dashboard only through an SSH tunnel                      |
| [0007](0007-publish-static-sites-through-the-lab.md)       | Publish static sites through the lab                              |
| [0008](0008-deploy-from-ci-through-the-lab.md)             | Deploy from CI through the lab                                    |
| [0009](0009-nightly-backups-to-object-storage.md)          | Nightly backups to object storage                                 |
| [0010](0010-helix-showcase-in-webgl.md)                    | The showcase is a WebGL helix driven by native scroll             |
| [0011](0011-search-metadata-from-the-server.md)            | Search metadata is rendered by the server                         |
| [0012](0012-draw-the-scene-only-while-watched.md)          | The scene draws only while watched and starts after the header    |
| [0013](0013-ground-control-reads-the-host-from-the-lab.md) | Ground control reads the host from inside the lab container       |
| [0014](0014-filter-the-fiber-clock-warning.md)             | The scene filters one three.js warning and precompiles shaders    |
| [0015](0015-register-only-used-three-classes.md)           | The scene registers only the three.js classes it uses             |
| [0016](0016-origin-requires-the-zone-certificate.md)       | The origin requires this zone's client certificate                |
| [0017](0017-admin-sessions-live-on-the-server.md)          | Admin sessions live on the server, behind a login limit           |
| [0018](0018-encrypt-the-opentofu-state.md)                 | The OpenTofu state is encrypted with a passphrase                 |
| [0019](0019-deploy-tokens-and-backup-key-are-scoped.md)    | Deploy tokens and the backup key are scoped to one job            |
| [0020](0020-a-second-vm-runs-models.md)                    | A second VM runs models, managed by the same Coolify              |
| [0021](0021-real-time-chat-runs-on-the-ai-vm.md)           | real-time-chat runs on the ai VM, behind the lab's proxy          |
| [0022](0022-the-board-moves-with-the-page.md)              | The board moves with the page, one to one                         |
| [0023](0023-the-rag-app-shares-the-notebooks-host.md)      | The rag app runs on the ai VM and shares the notebook's host      |
| [0024](0024-ground-control-reads-the-ai-vm-through-a-docker-proxy.md) | Ground control reads the ai VM through a read-only Docker proxy |
| [0025](0025-count-visits-with-a-self-hosted-umami.md)     | Visits are counted by a self-hosted Umami, through one tracker    |
| [0026](0026-limit-every-admin-login-and-offer-two-factor.md) | Every public admin login limits attempts, and two-factor is optional |
| [0027](0027-ci-waits-for-the-deployment.md) | CI waits for the deployment and fails with it |
