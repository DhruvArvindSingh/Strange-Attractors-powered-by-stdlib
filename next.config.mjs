/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@stdlib/math-base-special-sin',
    '@stdlib/math-base-special-cos',
    '@stdlib/math-base-special-exp',
    '@stdlib/random-base-normal',
    '@stdlib/blas-base-dnrm2',
  ],
};

export default nextConfig;
