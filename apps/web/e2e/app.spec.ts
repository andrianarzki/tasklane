import { expect, type Page, test } from '@playwright/test';

const PASSWORD = 'Tasklane123!';

async function logIn(page: Page, email: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
}

test('returns to the page that was asked for, with its filters', async ({ page }) => {
  await page.goto('/tasks?status=done&sortBy=title');
  await expect(page).toHaveURL(/\/login\?next=/);
  await logIn(page, 'dewi@example.com');
  await expect(page).toHaveURL(/\/tasks\?status=done&sortBy=title$/);
  await expect(page.getByRole('button', { name: 'Remove filter Done' })).toBeVisible();
});

test('explains a failed login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('dewi@example.com');
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Email or password is incorrect.')).toBeVisible();
});

test('creates, finds, updates, discusses and deletes a task', async ({ page }) => {
  const title = `Browser test ${Date.now()}`;
  await page.goto('/login');
  await logIn(page, 'raka@example.com');

  await page.getByRole('button', { name: 'Create task' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/Title/).fill(title);
  await dialog.getByLabel('Assignee').selectOption({ label: 'Bima Santoso' });
  await dialog.getByRole('button', { name: 'Create task' }).click();
  await expect(page.getByText('Task created')).toBeVisible();

  await page.getByLabel('Search tasks').fill(title);
  await expect(page).toHaveURL(/search=Browser/);
  await expect(page.getByText('1–1 of 1 task')).toBeVisible();
  await page.getByRole('link', { name: title }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  await page.getByRole('button', { name: /^Status: To do/ }).click();
  await page.getByRole('menuitemradio', { name: 'In review' }).click();
  await expect(page.getByRole('button', { name: /^Status: In review/ })).toBeVisible();

  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('dialog').getByLabel('Description').fill('Added while testing');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByLabel('Description').getByText('Added while testing'),
  ).toBeVisible();

  await page.getByLabel('Add a comment').fill('Looks good');
  await page.getByRole('button', { name: 'Add comment' }).click();
  await expect(page.getByRole('heading', { name: 'Comments (1)' })).toBeVisible();
  await expect(page.getByRole('listitem').getByText('Looks good')).toBeVisible();

  await page.locator('header').getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete task' }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await page.getByLabel('Search tasks').fill(title);
  await expect(page.getByText('No tasks match these filters')).toBeVisible();
});

test('keeps event tracking away from members', async ({ page }) => {
  await page.goto('/login?next=/events');
  await logIn(page, 'bima@example.com');
  await expect(page.getByText("You don't have access to this page")).toBeVisible();
  await expect(page.getByRole('link', { name: 'Event tracking' })).toHaveCount(0);
  expect((await page.request.get('/api/v1/events')).status()).toBe(403);
});

test('proves that events are stored', async ({ page }) => {
  await page.goto('/login?next=/events');
  await logIn(page, 'dewi@example.com');
  await page.getByRole('button', { name: 'Send test event' }).click();
  await expect(page.getByText('Not checked')).toHaveCount(0);
  await expect(page.getByText('Checking…')).toHaveCount(0);
  await expect(page.getByText('Failed')).toHaveCount(0);

  const firstRow = page.locator('tbody tr').first();
  await expect(firstRow).toContainText('test_event');
  await expect(firstRow).toContainText('Dewi Lestari');
  await firstRow.getByRole('button').click();
  await expect(page.locator('pre')).toContainText('"source": "verify_panel"');

  // Real actions are recorded too, not only the test event.
  await page.getByRole('button', { name: 'Event name' }).click();
  await page.getByRole('menuitemradio', { name: 'user_logged_in' }).click();
  await expect(firstRow).toContainText('method: password');
});

test('works on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await logIn(page, 'dewi@example.com');
  await expect(page.getByRole('button', { name: 'Create task' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Filters' }).click();
  await page.getByRole('checkbox', { name: 'In progress' }).click();
  await expect(page.getByRole('checkbox', { name: 'In progress' })).toBeChecked();
  await page.getByRole('checkbox', { name: 'High' }).click();
  await expect(page.getByRole('checkbox', { name: 'High' })).toBeChecked();
  await page.getByRole('button', { name: /^Show \d+ tasks?$/ }).click();
  await expect(page.getByRole('button', { name: 'Remove filter High' })).toBeVisible();
  await page.locator('ul a').first().click();
  await expect(page.getByRole('button', { name: 'Add comment' })).toBeInViewport();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
