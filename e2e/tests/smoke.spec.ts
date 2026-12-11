import { expect, test, type Page } from '@playwright/test';

// One story through every core flow, in a real browser against the real API and database.
const stamp = Date.now().toString(36);
const handle = `e2e-${stamp}`;
const email = `${handle}@filmhub.test`;

async function logIn(page: Page, who: string, password = 'filmhub-demo') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(who);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/feed$/);
}

test('sign up, build a profile, apply, post, follow, message; the owner shortlists', async ({ page }) => {
  // Sign up as an actor.
  await page.goto('/signup');
  await page.getByLabel('Name').fill('Rowan Test');
  await page.getByLabel('Handle').fill(handle);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('a-long-password');
  await page.getByRole('button', { name: 'Create account' }).click();

  // Profile: roles and a reel, then a credit.
  await expect(page).toHaveURL(/\/settings$/);
  await page.getByLabel(/^Roles/).fill('Actor, Voice Actor');
  await page.getByLabel(/^Reels/).fill('Showreel | https://example.com/reels/rowan');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved.');
  await page.getByLabel('Title', { exact: true }).fill('Lemon Ice, Late July');
  await page.getByLabel('Role', { exact: true }).fill('Ensemble');
  await page.getByRole('button', { name: 'Add credit' }).click();
  await expect(page.getByRole('list', { name: 'My credits' })).toContainText('Lemon Ice, Late July');
  await page.getByRole('link', { name: 'View my profile' }).click();
  await expect(page.getByRole('list', { name: 'Roles' })).toContainText('Voice Actor');
  await expect(page.getByRole('link', { name: 'Showreel' })).toHaveAttribute('href', 'https://example.com/reels/rowan');

  // Casting: apply for Nell.
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Casting' }).click();
  await page.getByRole('link', { name: /Nell Arden/ }).click();
  await page.getByLabel('Note to the casting team').fill('Available all of March.');
  await expect(page.getByLabel(/Reel or self-tape/)).toHaveValue('https://example.com/reels/rowan');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByRole('status')).toContainText('You applied');

  // Follow Teo, see his post in the feed, post my own.
  await page.goto('/people/teo-varga');
  await page.getByRole('button', { name: 'Follow' }).click();
  await expect(page.getByRole('button', { name: 'Unfollow' })).toBeVisible();
  await page.goto('/feed');
  await expect(page.getByRole('list', { name: 'Posts' })).toContainText('ferry wharf');
  await page.getByLabel('Share an update').fill('Just applied for Nell!');
  await page.getByRole('button', { name: 'Post' }).click();
  await expect(page.getByRole('list', { name: 'Posts' }).getByRole('listitem').first()).toContainText(
    'Just applied for Nell!',
  );

  // Message Teo.
  await page.goto('/people/teo-varga');
  await page.getByRole('link', { name: 'Message', exact: true }).click();
  await page.getByLabel('Message Teo Varga').fill('Hi Teo, are you shooting Kettle Bay?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Conversation with Teo Varga' })).toContainText('Kettle Bay?');

  // Teo sees it as unread.
  await page.getByRole('button', { name: 'Log out' }).click();
  await logIn(page, 'teo-varga@filmhub.test');
  await page.goto('/messages');
  await expect(page.getByRole('list', { name: 'Conversations' }).getByRole('listitem').first()).toContainText('1 new');

  // Mara owns the production: she crews up and shortlists the new applicant.
  await page.getByRole('button', { name: 'Log out' }).click();
  await logIn(page, 'mara-quill@filmhub.test');
  await page.goto('/productions/1');
  const addCrew = page.getByRole('form', { name: 'Add crew' });
  await addCrew.getByLabel('Handle').fill('felix-oduya');
  await addCrew.getByLabel('Role').fill('Sound Mixer');
  await addCrew.getByRole('button', { name: 'Add to crew' }).click();
  await expect(page.getByRole('table', { name: 'Crew' })).toContainText('Felix Oduya');
  await page.getByRole('link', { name: /Nell Arden/ }).click();
  await page.getByRole('button', { name: 'Shortlist Rowan Test' }).click();
  await expect(page.getByRole('button', { name: 'Shortlist Rowan Test' })).toBeDisabled();
});

test('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('mara-quill@filmhub.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Email or password is wrong')).toBeVisible();
});
