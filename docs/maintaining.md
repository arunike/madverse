# Help maintain Madverse

Many people want to build campus. Maintainers keep the guide clear, the map honest and the work moving. You don’t have to be a programmer.

## What a maintainer does

- Answers new issues and asks for the place, the source and the date when they are missing.
- Points it out when two people want to build the same thing.
- Tries changes in the running game and says exactly what to fix.
- Keeps the [contributing guide](../CONTRIBUTING.md) clear and fair, and suggests changes to it.
- Helps keep the work in progress in [#6](https://github.com/odysa/madverse/issues/6) up to date.

## How to start

You can do most of this today without special access.

1. Pick an open issue and check its source, or try an open pull request and describe what you saw.
2. Once you have helped a few times and want to do more, comment on [#6](https://github.com/odysa/madverse/issues/6). Say which part of campus or of the code you know and roughly how much time you have.
3. The project’s owner decides who gets more access and when.

## How decisions are made

- Talk in the issue, where everyone can read it. If something was settled elsewhere, write the result there.
- A public source beats a memory. A newer source beats an older one.
- If people still disagree, the owner decides.

## Before you merge

This part needs write access.

- The pull request solves one issue and says so with `Closes #` and its number. Work on a shared list such as #6 or #7 says `Part of #` instead, so the list stays open.
- What it adds is real, or the description says which parts are an estimate.
- You have looked at it in the running game.
- The automatic checks are green. On someone’s first pull request, read the changes before you start the checks, above all anything in `.github/workflows/`.
- Use **Squash and merge**. A merge to `main` publishes the game within about a minute and does not wait for the tests that run after it.

## What only the owner can do

- Give someone access.
- Update the friends service. Agree with the owner before you change `src/room-wire.js` or anything in `server/`.
- Choose a license and change the repository’s settings.
