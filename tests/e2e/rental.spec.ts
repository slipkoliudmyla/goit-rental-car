import { expect, test } from '@playwright/test';
import { API_BASE, PAGE_SIZE } from '../../src/lib/api';
import type { CarPage } from '../../src/types/car';

test('home, catalog, live filtering and pagination', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Find your perfect rental car' })).toBeVisible();
  const firstResponse = page.waitForResponse(
    (response) => response.url().startsWith(`${API_BASE}/cars?`) && response.ok(),
  );
  await page.getByRole('link', { name: 'View Catalog' }).click();
  const first: CarPage = await (await firstResponse).json();
  await expect(page.getByRole('article')).toHaveCount(Math.min(PAGE_SIZE, first.totalCars));
  const nextResponse = page.waitForResponse(
    (response) =>
      response.url().includes('page=2') &&
      response.url().startsWith(`${API_BASE}/cars?`) &&
      response.ok(),
  );
  await page.getByRole('button', { name: 'Load More' }).click();
  const next: CarPage = await (await nextResponse).json();
  await expect(page.getByRole('article')).toHaveCount(first.cars.length + next.cars.length);

  // Price is the API's inclusive maximum; brand and each mileage boundary are backend params.
  await page.getByLabel('Car brand').selectOption('Kia');
  await page.getByLabel('Price/ 1 hour').selectOption('50');
  await page.getByLabel('Mileage from').fill('6000');
  await page.getByLabel('Mileage to').fill('6500');
  const filteredResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === '/cars' &&
      url.searchParams.get('brand') === 'Kia' &&
      url.searchParams.get('minMileage') === '6000' &&
      response.ok()
    );
  });
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const filtered = await filteredResponse;
  const url = new URL(filtered.url());
  expect(Object.fromEntries(url.searchParams)).toMatchObject({
    page: '1',
    brand: 'Kia',
    price: '50',
    minMileage: '6000',
    maxMileage: '6500',
  });
  const filteredData: CarPage = await filtered.json();
  expect(
    filteredData.cars.every(
      (car) =>
        car.brand === 'Kia' &&
        Number(car.rentalPrice) <= 50 &&
        car.mileage >= 6000 &&
        car.mileage <= 6500,
    ),
  ).toBe(true);
  await expect(page.getByRole('article')).toHaveCount(filteredData.cars.length);
  await expect(page.getByRole('button', { name: 'Load More' })).toHaveCount(0);

  // Returning to the unfiltered catalog must not retain previously loaded pages.
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(first.cars.length);
  await expect(page.getByRole('button', { name: 'Load More' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('details open in a new tab and send the documented booking payload', async ({
  page,
  context,
}) => {
  await page.goto('/catalog');
  const link = page.getByRole('link', { name: /read more about/i }).first();
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^\/catalog\/[^/]+$/);
  const [details] = await Promise.all([context.waitForEvent('page'), link.click()]);
  await expect(details.getByRole('heading', { name: 'Book your car now' })).toBeVisible();
  expect(details.url()).toContain(href!);
  await expect(details.getByRole('heading', { name: 'Rental Conditions:' })).toBeVisible();
  await expect(details.getByRole('heading', { name: 'Car Specifications:' })).toBeVisible();
  await expect(details.getByRole('img')).toBeVisible();

  // Isolate POST to avoid creating a real booking in the shared school backend.
  let bookingBody: unknown;
  await details.route(`${API_BASE}/cars/*/booking-requests`, async (route) => {
    expect(route.request().method()).toBe('POST');
    bookingBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Booking request accepted.' }),
    });
  });
  await details.getByLabel('Name (required)').fill('Test Student');
  await details.getByLabel('Email (required)').fill('student@example.com');
  await details.getByLabel('Comment').fill('Test booking');
  await details.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(details.getByRole('status')).toContainText('Booking successful!');
  expect(bookingBody).toEqual({
    name: 'Test Student',
    email: 'student@example.com',
    comment: 'Test booking',
  });
  await expect(details.getByLabel('Name (required)')).toHaveValue('');
});

test('empty results and invalid mileage have clear feedback', async ({ page }) => {
  await page.goto('/catalog');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.getByLabel('Mileage from').fill('9000');
  await page.getByLabel('Mileage to').fill('2000');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Minimum mileage cannot exceed maximum mileage' }),
  ).toBeVisible();
  await page.getByLabel('Mileage from').fill('999999');
  await page.getByLabel('Mileage to').fill('');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No cars found' })).toBeVisible();
});

test('Load More retains the selected price filter and images render', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/catalog');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.getByLabel('Price/ 1 hour').selectOption('50');
  const firstResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === '/cars' &&
      url.searchParams.get('price') === '50' &&
      url.searchParams.get('page') === '1' &&
      response.ok()
    );
  });
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const first: CarPage = await (await firstResponse).json();
  await expect(page.getByRole('article')).toHaveCount(first.cars.length);
  const secondResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === '/cars' &&
      url.searchParams.get('price') === '50' &&
      url.searchParams.get('page') === '2' &&
      response.ok()
    );
  });
  await page.getByRole('button', { name: 'Load More' }).click();
  const second: CarPage = await (await secondResponse).json();
  expect(second.cars.every((car) => Number(car.rentalPrice) <= 50)).toBe(true);
  await expect(page.getByRole('article')).toHaveCount(first.cars.length + second.cars.length);
  await expect(page.getByRole('button', { name: 'Load More' })).toHaveCount(0);
  await expect
    .poll(() =>
      page
        .getByRole('article')
        .first()
        .locator('img')
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  expect(errors).toEqual([]);
});

test('refreshing same filters shows loader; URL survives reload and direct navigation', async ({
  page,
}) => {
  await page.goto('/catalog?maxMileage=6500');
  await expect(page.getByLabel('Mileage to')).toHaveValue('6500');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.route(`${API_BASE}/cars?**`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 750));
    await route.continue();
  });
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByText('Refreshing cars…')).toBeVisible();
  await expect(page.getByText('Refreshing cars…')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Mileage to')).toHaveValue('6500');
  await expect(page.getByRole('article').first()).toBeVisible();
  const href = await page
    .getByRole('link', { name: /read more about/i })
    .first()
    .getAttribute('href');
  await page.goto(href!);
  await expect(page.getByRole('heading', { name: 'Book your car now' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Book your car now' })).toBeVisible();
  const today = await page.locator('#date').getAttribute('min');
  expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await page.locator('#date').fill('2020-01-01');
  expect(
    await page
      .locator('#date')
      .evaluate((input: HTMLInputElement) => input.validity.rangeUnderflow),
  ).toBe(true);
});

test('zero maximum is rejected and empty result has exactly one clear button', async ({ page }) => {
  await page.goto('/catalog');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.getByLabel('Mileage to').fill('0');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Maximum mileage must be greater than zero' }),
  ).toBeVisible();
  await page.getByLabel('Mileage to').fill('1');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No cars found' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clear filters', exact: true })).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.getByRole('article').first()).toBeVisible();
});
