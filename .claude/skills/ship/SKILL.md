---
name: ship
description: Take finished work from the working tree to an open pull request with green CI: branch, verify, review, commit, push, open PR, watch CI.
disable-model-invocation: true
argument-hint: "[optional PR title or branch name]"
---

Ship the current changes as a pull request. `$ARGUMENTS` may give a title or branch name.

1. **Branch.** If on `main`, create a branch named `type/short-name` (type: feat, fix, chore, docs, test,
   refactor). `main` is protected; never commit to it.
2. **Verify.** Run `npm run verify`. Fix failures before continuing (see the `verify` skill).
3. **Tests.** If new behaviour has no test, use the `test-writer` subagent, then verify again.
4. **Review.** Use the `code-reviewer` subagent on the branch. Fix every blocker and major finding. For a
   minor finding, fix it or note why not. Re-run verify if you changed code.
5. **Commit.** Stage specific files (never `git add -A` blindly; check `git status` for stray files and
   secrets). Write a Conventional Commits message: `type(scope): summary`, with a body that says why.
   The pre-commit hook runs lint, typecheck and tests. Never use `--no-verify`.
6. **Push and open the PR.** `git push -u origin <branch>`, then `gh pr create` using
   `.github/pull_request_template.md`. Fill in every checklist item honestly; mark items that do not apply.
   Include the reviewer's verdict and anything left unresolved.
7. **Watch CI.** `gh pr checks --watch`. If it fails, read the log (`gh run view --log-failed`), fix, push.
8. **Report** the PR URL, CI status, and open review notes. Do not merge unless the user asks. When they
   do: `gh pr merge --squash --delete-branch`.
