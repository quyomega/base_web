import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, '.', 'IAM_'),
    ...loadEnv(mode, '.', 'PORTAL_'),
  };
  const iamBaseUrl = env.IAM_BASE_URL;
  const portalBaseUrl = env.PORTAL_BASE_URL;

  if (!iamBaseUrl) {
    throw new Error('Thiếu IAM_BASE_URL trong file .env.');
  }

  const iamUrlMatch = iamBaseUrl.match(/^(https?:\/\/)([^/]+)$/);
  const iamHost = iamUrlMatch?.[2];
  if (!iamUrlMatch || !iamHost?.includes('api-iam.')) {
    throw new Error('IAM_BASE_URL cần dùng hostname IAM có dạng api-iam.*.');
  }
  if (!portalBaseUrl) {
    throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');
  }

  const portalOrigin = `${iamUrlMatch[1]}${iamHost.replace('api-iam.', 'energy.')}`;

  return {
    plugins: [react()],
    envPrefix: ['VITE_', 'IAM_', 'PORTAL_'],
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
          target: portalBaseUrl,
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
