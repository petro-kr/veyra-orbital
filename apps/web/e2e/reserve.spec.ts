import { expect, type Page, test } from '@playwright/test';
import { apiError, mockApi, REFERENCE } from './mockApi';

/** Radios are visually hidden inside their card, as real users click the card. */
const pick = (page: Page, name: string | RegExp) =>
  page.locator('label', { has: page.getByRole('radio', { name }) }).click();

async function openForm(page: Page) {
  await page.goto('/#reserve');
  await page.getByRole('button', { name: 'Reserve a seat' }).click();
  await expect(page.getByRole('heading', { name: 'Choose your launch date' })).toBeFocused();
}

async function fillToReview(page: Page) {
  await pick(page, /^VO-03/);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Choose your mission' })).toBeVisible();
  await pick(page, /^Apogee/);
  await pick(page, 'Two guests');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Who should we contact?' })).toBeVisible();
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Last name').fill('Lovelace');
  await page.getByLabel('Email').fill(' ADA@example.com ');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Review and hold your seat' })).toBeVisible();
}

test('a guest reserves two seats and finds the reservation again', async ({ page }) => {
  const api = await mockApi(page);
  await openForm(page);
  await fillToReview(page);

  // The review shows the shared quote: Apogee plus a companion at 20%.
  await expect(page.getByText('$2,520,000')).toBeVisible();
  await expect(page.getByText('$252,000')).toBeVisible();

  // Submitting without consent stays on the review step with the message.
  await page.getByRole('button', { name: 'Hold my seat' }).click();
  await expect(page.getByText('Please agree so an advisor can contact you')).toBeVisible();

  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Hold my seat' }).click();

  await expect(page.getByRole('heading', { name: /Your seats are held, Ada/ })).toBeFocused();
  await expect(page.getByText(REFERENCE)).toBeVisible();
  expect(api.sent).toHaveLength(1);
  expect(api.sent[0]).toMatchObject({
    flightId: 'vo-03',
    tier: 'apogee',
    guests: 2,
    contact: { email: 'ada@example.com' },
    website: '',
  });

  await page.getByRole('button', { name: 'Already reserved? Find your reservation' }).click();
  const lookup = page.getByRole('form', { name: 'Find a reservation' });
  await lookup.getByLabel('Reference').fill(REFERENCE.toLowerCase());
  await lookup.getByLabel('Email').fill('ada@example.com');
  await lookup.getByRole('button', { name: 'Find' }).click();
  await expect(page.getByRole('status').getByText(/Held · waiting/)).toBeVisible();
});

test('each step checks its own fields before moving on', async ({ page }) => {
  await mockApi(page);
  await openForm(page);

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Choose a flight')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Choose your launch date' })).toBeVisible();
});

test('a fully booked flight cannot be chosen', async ({ page }) => {
  await mockApi(page, { seatsLeft: { 'vo-02': 0 } });
  await openForm(page);
  await expect(page.getByRole('radio', { name: /^VO-02.*Fully booked/ })).toBeDisabled();
});

test('when seats run out during booking, the guest is sent back to pick a flight', async ({
  page,
}) => {
  await mockApi(page, {
    reserveError: {
      status: 409,
      body: apiError('not_enough_seats', 'Only 1 seat left on VO-03.', {
        flightId: 'Not enough seats on this flight',
      }),
    },
  });
  await openForm(page);
  await fillToReview(page);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Hold my seat' }).click();

  await expect(page.getByRole('heading', { name: 'Choose your launch date' })).toBeVisible();
  await expect(page.getByText('Only 1 seat left on VO-03.')).toBeVisible();
});

test('a rate-limited request explains itself and keeps the form filled', async ({ page }) => {
  await mockApi(page, {
    reserveError: {
      status: 429,
      body: apiError(
        'rate_limited',
        'Too many requests from this connection. Please try again in 15 minutes.',
      ),
    },
  });
  await openForm(page);
  await fillToReview(page);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Hold my seat' }).click();

  await expect(page.getByRole('alert')).toContainText('Please try again in 15 minutes.');
  await expect(page.getByRole('heading', { name: 'Review and hold your seat' })).toBeVisible();
});
