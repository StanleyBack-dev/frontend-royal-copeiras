const SHA = /^[0-9a-f]{7,40}$/i;

/**
 * The deploy workflow passes APP_VERSION (package.json, kept by release-please)
 * and APP_COMMIT_SHA to the runtime.
 */
export function readBuildInfo(env = process.env) {
  const commit = env.APP_COMMIT_SHA?.trim() ?? "";
  return {
    version:
      env.APP_VERSION?.trim() || env.npm_package_version?.trim() || "dev",
    commit: SHA.test(commit) ? commit.toLowerCase() : null,
  };
}
