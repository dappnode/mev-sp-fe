if (!process.env.BACKEND_URL) {
  throw new Error('BACKEND_URL environment variable is not defined');
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.BACKEND_URL}/:path*`,
      },
    ];
  },

  webpack: (config, { isServer, webpack }) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding');
    if (isServer) {
      // The wallet provider is loaded with `ssr: false` and never runs on the
      // server. Drop it from the server build so the wallet SDKs (whose
      // optional dependencies are not installed) stay out of the Worker bundle.
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^@\/providers\/ConnectWallet$/,
        })
      );
    }
    // MetaMask's browser bundle also references storage used only on React Native.
    config.resolve.fallback = {
      ...config.resolve.fallback,
      '@react-native-async-storage/async-storage': false,
    };
    return config;
  },

  async headers() {
    const headers = [];
    if (process.env.NEXT_PUBLIC_SELECTED_CHAIN === 'hoodi') {
      headers.push({
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex',
          },
        ],
        source: '/:path*',
      });
    }
    return headers;
  },
};

module.exports = nextConfig;
