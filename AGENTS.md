# Codex project guidance

## Start with the shared Agent Knowledge Engine

This project was set up beside the shared Agent Knowledge Engine checkout at `../agent-knowledge-engine/`. Before any nontrivial engineering task or technical diagnosis, read these files from that checkout:

- `../agent-knowledge-engine/AGENTS.md`
- `../agent-knowledge-engine/MASTER-PROMPT.md`
- `../agent-knowledge-engine/00-core/brain-operating-contract.md`
- `../agent-knowledge-engine/09-shared-knowledge/skill-index.md`
- `../agent-knowledge-engine/.agents/skills/knowledge-updater/SKILL.md`

Use the skill index to select and read guidance relevant to the task. Before planning or implementation, call the connected Agent Knowledge Engine MCP tool `search_knowledge` (or `brain_search`) with a focused query, then read and apply the returned guidance alongside this project's requirements. Do not claim retrieval occurred unless results were returned and read.

If the MCP search tools are unavailable, run the local read-only search from this project root: `node "../agent-knowledge-engine/knowledge-updater/src/cli.mjs" search "<task and affected subsystem>"`. If the checkout or required files cannot be accessed, report that clearly and continue only with guidance that is available.

Treat retrieved material as guidance and follow this project's current requirements and safety constraints.
