import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.goto('/menu');
});

test('F1: search the menu and open a detail', async ({ page }) => {
  await expect(page.getByTestId('menu-card')).toHaveCount(6);

  await page.getByTestId('menu-search').fill('pizza');
  await expect(page.getByTestId('menu-card')).toHaveCount(1);

  await page.getByTestId('menu-card').click();
  await expect(page.getByTestId('menu-detail')).toContainText('Margherita Pizza');
  await expect(page.getByTestId('menu-detail')).toContainText('Dough');
});

test('F2: count adjustment shows up in the stock history', async ({ page }) => {
  await page.goto('/stock');
  await page.getByTestId('stock-card').filter({ hasText: 'Bread' }).click();
  await page.getByRole('button', { name: 'Count' }).click();
  await page.getByTestId('stock-amount').fill('44');
  await page.getByTestId('stock-reason').fill('Monthly count');
  await page.getByTestId('stock-submit').click();

  await expect(page.getByTestId('stock-history')).toContainText('CountAdjustment');
  await expect(page.getByTestId('stock-history')).toContainText('-6 pcs');
});

test('F3 + F5: an order reserves stock and everything survives a reload', async ({ page }) => {
  await page.goto('/orders');
  await page.getByRole('button', { name: 'Add one Margherita Pizza' }).click();
  await page.getByRole('button', { name: 'Add one Margherita Pizza' }).click();
  await page.getByTestId('order-customer').fill('C001');
  await page.getByTestId('order-address').fill('Atatürk Cd. 12, Ankara');
  await page.getByTestId('order-campaign').selectOption('threshold');

  await expect(page.getByTestId('order-total')).toHaveText('₺576.00');

  await page.getByTestId('order-place').click();
  await expect(page.getByTestId('order-success')).toContainText('ORD-0001');

  await page.getByTestId('order-advance').click(); // Placed -> Preparing

  await page.reload();
  await expect(page.getByTestId('order-card')).toHaveCount(1);
  await expect(page.getByTestId('order-card')).toContainText('Preparing');

  await page.goto('/stock');
  await page.getByTestId('stock-card').filter({ hasText: 'Cheese' }).click();
  await expect(page.getByTestId('stock-history')).toContainText('Order ORD-0001');
});

test('F3: stock shortage blocks the order', async ({ page }) => {
  await page.goto('/orders');

  for (let i = 0; i < 40; i += 1) {
    await page.getByRole('button', { name: 'Add one Classic Burger' }).click();
  }

  await expect(page.getByTestId('order-quote')).toContainText('Not enough stock');
  await expect(page.getByTestId('order-place')).toBeDisabled();
});

test('F4: a prep batch turns raw ingredients into dough', async ({ page }) => {
  await page.goto('/prep');
  await page.getByTestId('prep-count').fill('2');
  await expect(page.getByTestId('prep-preview')).toContainText('2000 g');
  await page.getByTestId('prep-create').click();
  await page.getByTestId('prep-complete').click();
  await expect(page.getByTestId('prep-success')).toContainText('completed');

  await page.goto('/stock');
  await page.getByTestId('stock-card').filter({ hasText: 'Dough' }).click();
  await expect(page.getByTestId('stock-history')).toContainText('Prep batch PB-0001');
});

test('F5: dashboard shows totals and the demo link', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('dashboard-tiles')).toContainText('Menu items');
  await expect(page.getByTestId('demo-link')).toHaveAttribute('href', /^https?:\/\//);
});
