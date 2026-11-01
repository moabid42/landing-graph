# Minimatch compatibility adapter

ESLint 9 and the React lint plugins depend on minimatch 3's callable CommonJS
export. The root dependency override routes those callers through this adapter
to minimatch 11.0.3 or newer, which fixes
[GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249).
The adapter preserves the callable export and named helpers such as `Minimatch`.
The underlying implementation remains a normal, audited npm dependency.

This is temporary audit compatibility, rather than a confirmed security fix for
minimatch 3.1.5. That release does not contain the `firstPhasePreProcess` or
`secondPhasePreProcess` methods described in the advisory. The published affected
range still includes it; an
[upstream correction](https://github.com/github/advisory-database/pull/10807)
proposes excluding releases before 7.0.0. We retain the adapter to preserve this
repository's policy of a full audit with no exceptions.

Once npm's advisory data excludes minimatch 3.1.5, remove the root `minimatch`
devDependency and override, this directory, and
`tests/unit/minimatch-compat.test.js`. Regenerate the lockfile with `npm install`,
then verify `npm run audit` and `npm run lint`. We can also remove the adapter
if all lint dependencies support a patched minimatch version directly.
