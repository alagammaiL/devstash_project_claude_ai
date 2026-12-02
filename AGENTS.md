<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Neon MCP database guidance

- For MCP requests involving Devstash database data, use the Neon project named `devstash` and its `Development` branch by default.
- Resolve the branch by its name before querying; do not assume a branch ID. If the project or `Development` branch cannot be identified, stop and ask rather than falling back to another branch.
- Do not access or query the `production` branch unless the user explicitly names Production in their current request.
- Treat database requests as read-only unless the user explicitly asks to make a change. Before any write, confirm the target is `Development` and the requested change is clear.
- Never write to Production unless the user explicitly names Production and directly requests the specific write. Ask for confirmation if the target or intended change is ambiguous.
