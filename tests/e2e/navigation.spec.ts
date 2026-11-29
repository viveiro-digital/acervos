import { test, expect } from '@playwright/test';

test('início: filtros refletem na URL e escondem itens', async ({ page }) => {
  await page.goto('/');
  const argentina = await page.locator('#lista > li[data-pais~="AR"]').count();
  expect(argentina).toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Filtros', exact: true }).click();
  await page.locator('#f-pais').selectOption('AR');
  await expect(page).toHaveURL(/\/\?pais=AR$/);
  await expect(page.locator('#lista > li:visible')).toHaveCount(argentina);
  await expect(page.locator('[data-id="potencia-tortillera"]')).toBeVisible();
  await expect(page.locator('[data-id="casca"]')).toBeHidden();
  await expect(page.locator('#contagem')).toContainText(`${argentina} de`);
});

test('início: busca ignora acentos', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'amapa');
  await expect(page).toHaveURL(/q=amapa/);
  const resultados = page.locator('#lista > li:visible');
  await expect(resultados).toHaveCount(1);
  await expect(resultados.first()).toHaveAttribute('data-id', 'museu-kuahi');
});

test('início: remover chip limpa o filtro', async ({ page }) => {
  await page.goto('/?q=cartaz&pais=BR');
  await page.locator('#chips button').first().click();
  await expect(page).toHaveURL(/\/\?pais=BR$/);
});

test('capa abre a entrada em página inteira e voltar restaura os filtros', async ({ page }) => {
  await page.goto('/?pais=BR');
  const cover = page.locator('[data-id="irohin"] .collection-cover');
  await cover.scrollIntoViewIfNeeded();
  const box = await cover.boundingBox();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(page).toHaveURL(/\/acervos\/irohin\/$/);
  await expect(page.locator('article h1')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/\?pais=BR$/);
  await expect(page.locator('#f-pais')).toHaveValue('BR');
});

test('ícone do card abre a fonte em nova aba', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('[data-id="biblioteca-de-zines"] .tile-source');
  await expect(link).toHaveAttribute('href', 'https://www.biblioteca-de-zines.com.br/zines');
  await expect(link).toHaveAttribute('target', '_blank');
});

test('registro: URL direta funciona e tem h1 único', async ({ page }) => {
  const res = await page.goto('/acervos/casca/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Arquivo CASCA');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('início lista tudo e o link abre a página do registro', async ({ page }) => {
    await page.goto('/?pais=AR');
    const total = Number((await page.locator('#contagem').textContent())?.match(/\d+/)?.[0]);
    expect(total).toBeGreaterThan(40);
    await expect(page.locator('#lista > li:visible')).toHaveCount(total);
    await page.locator('a[data-open="casca"]').click();
    await expect(page).toHaveURL(/\/acervos\/casca\/$/);
  });
});

test('início: consulta em espanhol encontra seção com relevância', async ({ page }) => {
  await page.goto('/?q=carteles+politicos');
  await expect(page.locator('#lista > li:visible').first()).toHaveAttribute('data-id', 'diseno-nacional');
});

test('início: busca o conteúdo catalogado e tolera erro de digitação', async ({ page }) => {
  await page.goto('/?q=Carlos+Moura');
  await expect(page.locator('#lista > li:visible').first()).toHaveAttribute('data-id', 'irohin');
  await page.fill('#q', 'bibliotcea de zines');
  await expect(page.locator('#lista > li:visible').first()).toHaveAttribute('data-id', 'biblioteca-de-zines');
});

test('início: encontra a biblioteca pelo clube de zines', async ({ page }) => {
  await page.goto('/?q=clube+de+zines');
  const first = page.locator('#lista > li:visible').first();
  await expect(first).toHaveAttribute('data-id', 'biblioteca-de-zines');
  await expect(first).toContainText('Uma biblioteca virtual e código aberto');
});

test('o endereço antigo preserva a busca e os filtros no catálogo inicial', async ({ page }) => {
  await page.goto('/explorar/?q=carteles+politicos&pais=CL');
  await expect(page).toHaveURL(/\/\?q=carteles\+politicos&pais=CL$/);
  await expect(page.locator('#lista > li:visible').first()).toHaveAttribute('data-id', 'diseno-nacional');
});

test('buscar e abrir um acervo rapidamente mantém a busca ao voltar ao catálogo', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const form = document.getElementById('filtros') as HTMLFormElement;
    const input = document.getElementById('q') as HTMLInputElement;
    input.value = 'carteles politicos';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    form.requestSubmit();
    document.querySelector<HTMLAnchorElement>('a[data-open="diseno-nacional"]')!.click();
  });
  await expect(page.locator('article h1')).toBeVisible();
  await expect(page).toHaveURL(/\/acervos\/diseno-nacional\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=carteles\+politicos$/);
});

test('registro: mostra quem mantém e não expõe pendências internas', async ({ page }) => {
  await page.goto('/acervos/museu-kuahi/');
  await expect(page.getByText('Quem mantém', { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('protocolo comunitário para os objetos rituais publicados');
});

test('páginas internas antigas não existem mais', async ({ request }) => {
  for (const path of ['/revisao/', '/comparar/', '/sobre/', '/metodologia/']) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test('eixos ficam só nos dados e não aparecem no site', async ({ page }) => {
  for (const path of ['/', '/acervos/zumvi/', '/contribuir/']) {
    await page.goto(path);
    await expect(page.locator('body')).not.toContainText(/Memória negra|Memórias LGBT\+|Eixo/);
  }
});
