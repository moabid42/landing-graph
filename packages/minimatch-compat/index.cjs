// ESLint 9 and its React plugins expect minimatch 3's callable CommonJS
// export. Keep that interface while delegating matching to the patched
// implementation; overriding directly to minimatch 11 breaks those callers.
const modern = require('minimatch-modern')

module.exports = Object.assign(modern.minimatch, modern)
