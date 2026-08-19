import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { checkUsername } from "../src/checkUsername.js";

// One username already registered, so the already_taken partition has something
// to collide with.
const existingUsernames = new Set(["alice99"]);

// One case per equivalence partition. Each case asserts the exact reason string
// rather than a bare pass or fail, because the reason is what identifies which
// partition the input landed in.
describe("one case per partition, seven total", () => {
    it("too_short: shorter than the three-character minimum", () => {
        assert.deepEqual(checkUsername("ab", existingUsernames), {
            valid: false,
            reason: "too_short",
        });
    });

    it("too_long: longer than the twenty-character maximum", () => {
        assert.deepEqual(checkUsername("a".repeat(21), existingUsernames), {
            valid: false,
            reason: "too_long",
        });
    });

    it("disallowed_characters: contains a character outside letters, digits, underscore", () => {
        assert.deepEqual(checkUsername("ab-cd", existingUsernames), {
            valid: false,
            reason: "disallowed_characters",
        });
    });

    it("invalid_start: first character is not a letter", () => {
        assert.deepEqual(checkUsername("1alice", existingUsernames), {
            valid: false,
            reason: "invalid_start",
        });
    });

    it("reserved_word: matches the reserved list, the partition no requirements document stated", () => {
        assert.deepEqual(checkUsername("admin", existingUsernames), {
            valid: false,
            reason: "reserved_word",
        });
    });

    it("already_taken: matches a username already registered", () => {
        assert.deepEqual(checkUsername("alice99", existingUsernames), {
            valid: false,
            reason: "already_taken",
        });
    });

    it("valid: satisfies every rule", () => {
        assert.deepEqual(checkUsername("bob_2024", existingUsernames), {
            valid: true,
        });
    });
});

// The branch order is part of the specification, not an implementation detail,
// so it gets assertions of its own.
describe("branch order", () => {
    it("reports disallowed_characters before invalid_start", () => {
        // "$bob" breaks both rules. The earlier branch wins.
        assert.deepEqual(checkUsername("$bob", existingUsernames), {
            valid: false,
            reason: "disallowed_characters",
        });
    });

    it("reports reserved_word before already_taken", () => {
        // "admin" is reserved and registered. The reserved check runs first, so
        // no lookup is needed to reject it.
        assert.deepEqual(checkUsername("admin", new Set(["admin"])), {
            valid: false,
            reason: "reserved_word",
        });
    });
});
