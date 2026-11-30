import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'IAM_');
  const iamBaseUrl = env.IAM_BASE_URL;

  if (!iamBaseUrl) {
    throw new Error('Thiếu IAM_BASE_URL trong file .env.');
  }

  const iamUrl = new URL(iamBaseUrl);
  if (!iamUrl.hostname.includes('api-iam.')) {
    throw new Error('IAM_BASE_URL cần dùng hostname IAM có dạng api-iam.*.');
  }

  const portalApiUrl = new URL(iamUrl);
  portalApiUrl.hostname = portalApiUrl.hostname.replace('api-iam.', 'api-energy.');
  const portalOriginUrl = new URL(iamUrl);
  portalOriginUrl.hostname = portalOriginUrl.hostname.replace('api-iam.', 'energy.');
  const portalOrigin = portalOriginUrl.origin;

  return {
    plugins: [react()],
    envPrefix: ['VITE_', 'IAM_'],
    server: {
      proxy: {
        '/iam-api': {
          target: iamBaseUrl,
          changeOrigin: true,
          cookieDomainRewrite: '',
          cookiePathRewrite: '/',
          rewrite: (path) => path.replace(/^\/iam-api/, ''),
          configure: (proxy) => proxy.on('proxyReq', (proxyRequest) => {
            proxyRequest.setHeader('Origin', portalOrigin);
            proxyRequest.setHeader('X-ICORP-Session', '1');
          }),
        },
        '/portal-api': {
          target: portalApiUrl.origin,
          changeOrigin: true,
          cookieDomainRewrite: '',
          cookiePathRewrite: '/',
          rewrite: (path) => path.replace(/^\/portal-api/, ''),
          configure: (proxy) => proxy.on('proxyReq', (proxyRequest) => {
            proxyRequest.setHeader('Origin', portalOrigin);
            proxyRequest.setHeader('X-ICORP-Session', '1');
          }),
        },
      },
    },
  };
});
