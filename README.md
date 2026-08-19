# Equivalence Partitioning: The Rule That Became a Spec

A username registration validator with six branches, the partition table each branch derives, and a test file that runs one case per partition, seven total, asserting the exact rejection reason each one returns.

> Companion code for the Autonoma blog post: **[Equivalence Partitioning: The Rule That Became a Spec](https://getautonoma.com/blog/equivalence-partitioning)**

## Requirements

Node 20 or newer. The tests use Node's built-in `node:test` runner and `node:assert/strict`, so there is nothing to install.

## Quickstart

```bash
git clone https://github.com/Autonoma-Tools/equivalence-partitioning.git
cd equivalence-partitioning
node --test tests/partitions.test.js
```

## What this repo shows

The blog post derives equivalence partitions twice for the same feature, username registration, and gets two different answers.

Read the requirements document, four rules in prose, and you get **six** partitions: five rejection classes plus the valid class. Read `src/checkUsername.js` instead, one partition per branch, and you get **seven**. The extra one is `reserved_word`, a check against a short list of names (`admin`, `root`, `support`, `help`, `api`) held back for routing and impersonation reasons that none of the four stated rules mention. A username can be the right length, made of allowed characters, start with a letter, and be entirely unclaimed, and still be rejected by that branch. No amount of careful reading of the document produces a test case for it. Reading the function takes the time it takes to read one more condition.

`tests/partitions.test.js` runs one case per partition, seven in total, and each case asserts the exact reason string rather than a bare pass or fail. The reason string is what identifies which partition the input landed in, so asserting on it is the difference between knowing the input was rejected and knowing it was rejected for the right cause.

### The partition table, read off the branches

| Branch in `checkUsername` | Partition | Reason returned |
| --- | --- | --- |
| Length below 3 | Too short | `too_short` |
| Length above 20 | Too long | `too_long` |
| Character outside letters, digits, underscore | Disallowed characters | `disallowed_characters` |
| First character not a letter | Invalid start | `invalid_start` |
| Matches the reserved list | Reserved word | `reserved_word` |
| Already in the registered set | Already taken | `already_taken` |
| No branch matched | Valid | returns `{ valid: true }` |

### Branch order is part of the specification

Two ordering properties hold in the shipped code, and `tests/partitions.test.js` asserts both:

- `disallowed_characters` is checked **before** `invalid_start`, so an input like `$bob` breaks both rules but reports `disallowed_characters`. The earlier branch always wins.
- `reserved_word` is checked **before** `already_taken`, so `admin` reports `reserved_word` whether or not it also appears in the registered set. Rejecting it by name costs nothing, and the lookup would only confirm what the name check already ruled out.

## Project structure

```
.
├── LICENSE
├── README.md
├── package.json
├── src/
│   └── checkUsername.js
└── tests/
    └── partitions.test.js
```

- `src/checkUsername.js`: the validator. Six branches in a fixed order, no dependencies.
- `tests/partitions.test.js`: one case per partition, seven total, plus the two branch-order assertions.

## About

This repository is maintained by [Autonoma](https://getautonoma.com) as reference material for the linked blog post. Autonoma builds autonomous AI agents that plan, execute, and maintain end-to-end tests directly from your codebase.

If something here is wrong, out of date, or unclear, please [open an issue](https://github.com/Autonoma-Tools/equivalence-partitioning/issues/new).

## License

Released under the [MIT License](./LICENSE) © 2026 Autonoma Labs.
