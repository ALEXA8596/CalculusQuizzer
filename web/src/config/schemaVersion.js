/**
 * Schema Version Configuration
 * Manages version compatibility for problem set files
 */

export const CURRENT_SCHEMA_VERSION = '1.0.0';
export const SUPPORTED_VERSIONS = ['1.0.0'];

/**
 * Parse semantic version string into components
 * @param {string} version - Version string (e.g., "1.0.0")
 * @returns {{ major: number, minor: number, patch: number }}
 */
export function parseVersion(version) {
  const [major, minor, patch] = version.split('.').map(Number);
  return { major, minor, patch };
}

/**
 * Compare two semantic versions
 * @param {string} a - First version
 * @param {string} b - Second version
 * @returns {number} - -1 if a < b, 0 if equal, 1 if a > b
 */
export function semverCompare(a, b) {
  const vA = parseVersion(a);
  const vB = parseVersion(b);
  
  if (vA.major !== vB.major) return vA.major > vB.major ? 1 : -1;
  if (vA.minor !== vB.minor) return vA.minor > vB.minor ? 1 : -1;
  if (vA.patch !== vB.patch) return vA.patch > vB.patch ? 1 : -1;
  return 0;
}

/**
 * Check if a file version is compatible with the app
 * @param {string} fileVersion - The schema version from a problem set file
 * @returns {boolean} - True if compatible
 */
export function isCompatible(fileVersion) {
  if (!fileVersion) return false;
  
  const { major: fileMajor } = parseVersion(fileVersion);
  const { major: appMajor } = parseVersion(CURRENT_SCHEMA_VERSION);
  
  // Same major version = compatible (can auto-migrate minor differences)
  return fileMajor === appMajor;
}

/**
 * Check if migration is needed
 * @param {string} fileVersion - The schema version from a problem set file
 * @returns {boolean} - True if migration needed
 */
export function needsMigration(fileVersion) {
  return semverCompare(fileVersion, CURRENT_SCHEMA_VERSION) < 0;
}
