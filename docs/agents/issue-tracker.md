# Issue tracker: GitHub

Use `gh` from this clone to manage issues and specs in the origin repository.

## Issue operations

- Publish: `gh issue create --title "..." --body "..."`. For multi-line
  bodies, use `--body-file -` and pass the text on stdin.
- Fetch: `gh issue view <number> --json number,title,body,labels,comments`.
- List: `gh issue list --state open --json number,title,body,labels,comments`.
  Filter by `--label` or change `--state` as needed.
- Comment: `gh issue comment <number> --body "..."`.
- Label: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Close: `gh issue close <number> --comment "..."`.

**PRs as a request surface: no.**

## Wayfinding

- Map: use one issue labelled `wayfinder:map` with Notes, Decisions-so-far
  and Fog sections.
- Children: create sub-issues with `gh issue create --parent <number>`.
  If unavailable, add `Part of #<parent>` to the child and list it in
  the parent's task list. Label each child `wayfinder:<type>` where
  type is `research`, `prototype`, `grilling` or `task`.
- Blocking: use GitHub issue dependencies. If unavailable, add
  `Blocked by: #<n>, #<n>` to the child. All blockers must be closed.
- Pick the first open, unassigned, unblocked child in map order.
  Claim it with `gh issue edit <number> --add-assignee @me` before other writes.
- Resolve: comment with the answer, close the child, then add a summary
  and link to Decisions-so-far on the map.
