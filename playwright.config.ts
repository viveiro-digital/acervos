import { defineConfig, devices } from '@playwright/test';

/**
 * Testes de regressão sobre o site gerado (dist/).
 * Rode `pnpm build` antes; o servidor é o `astro preview`.
 */
/** Porta do preview; mude com PORT=4400 pnpm test:e2e se a 4321 estiver ocupada. */
const port = Number(process.env.PORT ?? 4321);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'reports/playwright' }]],
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    // --ignore-lock mantém o preview em primeiro plano (sem ele, o Astro 7 vai para segundo plano fora de um terminal)
    command: `pnpm preview --port ${port} --ignore-lock`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
