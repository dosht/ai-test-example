# ai-test-example

A Next.js todo app with 3 intentional bugs — built as a demo target for the `ai-test-agent` skill.

## Related Repos

| Repo | Description |
|------|-------------|
| ai-test-example (current) | This repo — the buggy todo app to test against |
| [ai-test-agent](../ai-test-agent) | The skill that drives AI-powered test generation |
| [ai-browser](../ai-browser) | Chrome DevTools MCP integration used by the agent |
| [ai-testing-guide](../ai-testing-guide) | Documentation and walkthrough of the workflow |

## What Is This?

A minimal Next.js todo app with 3 hidden bugs. The app looks and feels correct at first glance — you can add todos, check them off, delete them, and filter by status. But three of those features are subtly broken.

Try finding the bugs yourself, or use the `ai-test-agent` skill to let an AI agent discover and document them automatically.

## Quick Start

```bash
git clone <this-repo>
cd ai-test-example
npm install
npm run dev
```

Then open a new Claude Code session, launch the AI Browser MCP, and run `/ai-tester`.

The agent will:
1. Explore the DOM and build a selector map
2. Write Playwright tests for each acceptance criterion
3. Run the tests and report which ones fail (and why)

## What to Expect

The agent explores the live app, identifies testable elements, writes Playwright specs in `tests/e2e/`, and updates `docs/story.md` with its findings. Expect it to find 2–3 bugs on the first pass.

## Branches

- `main` — clean starting state, no tests written yet
- `after-testing` — shows what the repo looks like after the agent has run: tests written, story updated, bugs documented

## The 3 Bugs

<details>
<summary>Spoiler: click to reveal</summary>

1. **Delete only hides** — clicking Delete sets `hidden: true` on the todo instead of removing it from state. The todo disappears visually but is still in localStorage, so it reappears after a page refresh.

2. **Counter stuck at 0** — the completed count in the footer is hardcoded to `0`. Toggling todos never updates it.

3. **Active filter is broken** — the "Active" filter returns `true` for all todos instead of filtering by `!t.completed`. Clicking "Active" shows all todos including completed ones.

</details>
