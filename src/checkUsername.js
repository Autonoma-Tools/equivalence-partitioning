// Username registration validator.
//
// Six branches, checked in the exact order below. The order is load-bearing: an
// input that breaks two rules at once reports the reason belonging to the earlier
// branch and never reaches the later one. Each branch defines one equivalence
// partition, so the partitions are the six rejection reasons plus the valid class,
// seven in total.

// Reserved names are withheld for reasons none of the length or character rules
// mention: routing needs words like "support" and "api" to resolve to a real
// destination rather than to whoever registered them first, and a name like
// "admin" would let an account impersonate the product itself.
const RESERVED_USERNAMES = new Set(["admin", "root", "support", "help", "api"]);

const MIN_LENGTH = 3;
const MAX_LENGTH = 20;
const ALLOWED_CHARACTERS = /^[A-Za-z0-9_]+$/;
const STARTS_WITH_LETTER = /^[A-Za-z]/;

/**
 * Validate a candidate username.
 *
 * @param {string} username - the candidate, as typed by the user.
 * @param {Set<string>} existingUsernames - lowercased usernames already registered.
 * @returns {{valid: true} | {valid: false, reason: string}}
 */
export function checkUsername(username, existingUsernames = new Set()) {
    // 1. Too short.
    if (username.length < MIN_LENGTH) {
        return { valid: false, reason: "too_short" };
    }

    // 2. Too long.
    if (username.length > MAX_LENGTH) {
        return { valid: false, reason: "too_long" };
    }

    // 3. Disallowed characters. This runs BEFORE the invalid-start check, so an
    //    input like "$bob" reports disallowed_characters and never reaches
    //    branch 4, even though its first character is also not a letter.
    if (!ALLOWED_CHARACTERS.test(username)) {
        return { valid: false, reason: "disallowed_characters" };
    }

    // 4. Must start with a letter.
    if (!STARTS_WITH_LETTER.test(username)) {
        return { valid: false, reason: "invalid_start" };
    }

    const normalized = username.toLowerCase();

    // 5. Reserved word. This runs BEFORE the already-taken lookup, so "admin"
    //    reports reserved_word whether or not it also appears in
    //    existingUsernames. Rejecting it by name costs nothing, and the lookup
    //    would only confirm what the name check already ruled out.
    if (RESERVED_USERNAMES.has(normalized)) {
        return { valid: false, reason: "reserved_word" };
    }

    // 6. Already registered.
    if (existingUsernames.has(normalized)) {
        return { valid: false, reason: "already_taken" };
    }

    return { valid: true };
}

export { RESERVED_USERNAMES, MIN_LENGTH, MAX_LENGTH };
