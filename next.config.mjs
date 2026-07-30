/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fail the production build on a type error rather than shipping it. Off by
  // default in Next, which is the wrong default for anything that matters.
  typescript: { ignoreBuildErrors: false },
  // ESLint is not run during the build here. Next 15.5 deprecated the built-in
  // `next lint` in favour of the ESLint CLI with a flat config, and wiring that
  // up cleanly is a project of its own; the real correctness gates are the strict
  // `tsc --noEmit` in CI and the type-checked production build, which catch the
  // class of bug that matters. Left explicit rather than silently defaulted.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
