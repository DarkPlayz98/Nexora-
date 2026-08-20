# Nexora platform architecture

## Product and loops

Nexora is built around three loops: Discover → Play → Create → Publish → Share → Discover; Download online → Play/Create offline → Reconnect → Sync; Idea → Nexora AI → Build → Test → Publish. The brand name and tagline are configuration values so the product can be renamed without rewriting platform code.

## Service boundaries

Nexora separates authentication, users, profiles, games, game servers, assets, discovery, AI, chat, friends, marketplace, analytics, moderation, reports, and notifications. Each service owns its data, exposes paginated APIs, emits events, and scales independently. Game servers are authoritative and never trust client-reported state.

## Database schema

Core tables use UUID primary keys, `created_at`, `updated_at`, soft-delete fields where appropriate, and indexes for owner, visibility, timestamps, and search keys.

- `users`: auth identity, email hash, username, session settings, safety flags.
- `profiles`: user id, avatar id, bio, achievements, creator stats.
- `games`: owner id, title, description, category, visibility, current version, rating aggregates.
- `game_versions`: game id, version number, manifest hash, changelog, publish state.
- `assets` and `asset_versions`: asset id, type, hash, size, dependencies, compression, license, permissions.
- `offline_downloads`: user id, device id, game id, version, bytes, status, keep-offline flag.
- `inventory`, `friends`, `followers`, `groups`, `messages`, `servers`, `sessions`, `reports`, `moderation`, `analytics`, and `marketplace_items` support social, safety, operations, and creator marketplace features.

## API contracts

APIs are versioned under `/api/v1`, require authorization where user data is involved, and return cursor-paginated collections. Important contracts include `GET /home`, `GET /discover`, `GET /games/{id}`, `POST /games`, `POST /games/{id}/publish`, `GET /games/{id}/manifest`, `POST /downloads/resume`, `POST /projects/{id}/sync`, `POST /ai/preview`, `POST /ai/apply`, `POST /chat/messages`, and `POST /reports`.

## Asset and game formats

A game version points to a signed manifest containing game metadata, engine compatibility, required services, offline capability, entry scene, scripts, and asset references. Each asset reference includes asset id, version, content hash, byte size, compression, dependencies, permissions, and license metadata. Assets are stored content-addressably, deduplicated by hash, verified before launch, and updated incrementally.

## Offline cache format

The local cache stores manifests, assets, creator projects, player saves, download checkpoints, and sync journals. Downloads are resumable by byte range and verified by hash. Users can enforce Wi-Fi-only mode, mobile data use, bandwidth caps, background downloads, and storage limits. Nexora caches user-selected downloads, recently played games, favorites, creator projects, and optional smart-preload recommendations rather than trying to mirror the full platform.

## Synchronization protocol

Offline edits append operations to a local journal. When reconnecting, the client compares local base version, local head, and cloud head. If histories diverge, Nexora presents Keep Local, Keep Cloud, and Merge options. No sync path silently overwrites creator work. Version history records autosaves, manual versions, local versions, cloud versions, rollbacks, AI previews, applied AI changes, and undo points.

## Security model

The platform uses secure auth, short-lived sessions, API authorization, rate limits, input validation, asset validation, sandboxed scripting, abuse reporting, blocking, muting, moderation queues, and server-authoritative gameplay. Creator scripts cannot access the host operating system, private files, credentials, arbitrary network sockets, or server commands. AI changes are staged as Preview → Apply → Undo.

## Runtime architecture

The runtime is planned as a lightweight 3D engine layer with rendering, physics, collision, lighting, materials, terrain, animation, particles, audio, UI, NPCs, vehicles, multiplayer replication, and sandboxed scripting. Performance features include level of detail, frustum culling, occlusion culling, asset streaming, texture compression, mesh optimization, adaptive graphics presets, and low-end device detection.
