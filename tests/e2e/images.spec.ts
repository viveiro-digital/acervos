import { test, expect } from '@playwright/test';

test('a página abre com a capa da coleção e as fontes recolhidas', async ({ page }) => {
  await page.goto('/acervos/irohin/');
  await expect(page.locator('.record-hero img')).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir o acervo/ })).toHaveAttribute('target', '_blank');
  await expect(page.getByText('Status do link', { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/O que conferimos|o que vimos/i);
  const sources = page.locator('details', { has: page.getByText('Fontes', { exact: true }) });
  await expect(sources).not.toHaveAttribute('open', '');
});

test('o registro mostra a captura ampliável e aponta para a página de origem', async ({ page }) => {
  await page.goto('/acervos/biblioteca-de-zines/');
  const view = page.getByRole('figure', { name: 'Vista da coleção' });
  const screenshot = view.getByRole('img');
  await expect(screenshot).toBeVisible();
  await screenshot.scrollIntoViewIfNeeded();
  await expect.poll(() => screenshot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(900);
  await expect(view.getByRole('link', { name: /Ampliar captura/ })).toHaveAttribute('href', /biblioteca-de-zines-detail\.jpg$/);
  await expect(view.getByRole('link', { name: /Ver esta página no acervo/ }))
    .toHaveAttribute('href', 'https://www.biblioteca-de-zines.com.br/zines');
});

test('acervos com pessoas retratadas não reproduzem itens, só a nota de cuidado', async ({ page }) => {
  await page.goto('/acervos/archivo-memoria-trans/');
  await expect(page.getByText(/nenhuma imagem do acervo é reproduzida/)).toBeVisible();
});
