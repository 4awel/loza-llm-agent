const backend = process.env.BACKEND_URL || 'http://127.0.0.1:4000';
const config = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: backend + '/:path*' }];
  },
};
export default config;
