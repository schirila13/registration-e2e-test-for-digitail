import { test, expect } from '@playwright/test';
import MailosaurClient from 'mailosaur';
import * as dotenv from 'dotenv';

dotenv.config();

const MAILOSAUR_API_KEY = process.env.MAILOSAUR_API_KEY;
const MAILOSAUR_SERVER_ID = process.env.MAILOSAUR_SERVER_ID;
//const MAILOSAUR_API = 'https://mailosaur.com/api';

test('Test Registragion page 1', async ({ page, browser }) => {
  const mailosaur = new MailosaurClient(MAILOSAUR_API_KEY); // 
  // Temporary email
  const emailAddress = `test-${Date.now()}@${MAILOSAUR_SERVER_ID}.mailosaur.net`;

  await page.goto('https://vet.digitail.io/clinics/animal-hospital-of-all-pets');
  
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByRole('dialog', { name: 'Create a new account' })).toBeVisible(); // Verify the registration dialog is visible

  await page.getByRole('textbox', { name: 'Email' }).fill(emailAddress);
  await page.locator('#field-phone-country').getByRole('combobox').fill('+40');
  await page.getByText('+40', { exact: true }).click();
  await page.getByTestId('phone-input-undefined').fill('0762 609 111');
  await page.getByRole('textbox', { name: 'First Name' }).fill('FirstNameTest');
  await page.getByRole('textbox', { name: 'Last Name' }).fill('LastNameTest');
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill('12345678');
  await page.getByRole('textbox', { name: 'Confirm Password' }).fill('12345678');
  await page.locator('.css-8atqhb > .css-79elbk > .css-j1sn5z > .css-j93siq > .css-18euh9p').click();
  await page.getByRole('combobox', { name: 'Address' }).fill('iasi 700620');
  await page.waitForTimeout(5000);
  
  await page.getByRole('option', { name: '700620 Iași, Romania' }).click();
  await page.getByRole('group').filter({ hasText: 'I agree with the Terms and' }).locator('span').first().click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByRole('textbox', { name: 'Patient Name' }).fill('Tom');
  await page.locator('#select-new-pets-0-species > .css-j1sn5z > .css-1vuf5pu > .css-18euh9p').click();
  await page.getByRole('option', { name: 'Cat' }).click();
  await page.locator('#select-new-pets-0-breed > .css-j1sn5z > .css-1vuf5pu > .css-18euh9p').click();
  await page.getByRole('option', { name: 'Russian Blue' }).click();
  await page.locator('#field-new-pets-0-pet-age-year').fill('1');
  await page.locator('#field-new-pets-0-pet-age-month').fill('1');
  await page.locator('#field-new-pets-0-pet-age-day').fill('1');
  await page.locator('#select-new-pets-0-gender > .css-j1sn5z > .css-1vuf5pu > .css-18euh9p').click();
  await page.getByRole('option', { name: 'Male', exact: true }).click();
  await page.locator('div').filter({ hasText: /^Select option$/ }).nth(3).click();
  await page.getByRole('option', { name: 'Neutered', exact: true }).click();
  await page.getByRole('textbox', { name: 'Color (optional)' }).fill('grey');
  await page.getByText('Patient NameSpeciesCatBreedRussian').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  
  await page.waitForTimeout(1000);
  await expect(page.getByText('A confirmation email has been sent. Please enter the confirmation code from the email in the field below.')).toBeVisible(); 
  // Verify submission success message

    const email = await mailosaur.messages.get(MAILOSAUR_SERVER_ID, {
    sentTo: emailAddress
  });

  const linkMatch = email.html.body.match(/https:\/\/vet\.digitail\.io\/api\/v1\/universal-links\/[^\s"]+/);
  expect(linkMatch).toBeTruthy(); // Ensure the link is found in the email body

  const confirmationLink = linkMatch[0];
  console.log(`Activation link: ${confirmationLink}`);

  const confirmationPage = await browser.newPage();
  await confirmationPage.goto(confirmationLink);
  await expect(confirmationPage.getByText('Your email has been verified!')).toBeVisible();
  await page.waitForTimeout(3000); // Verify the confirmation message is visible

  // Check if confirmationPage URL contains the activation path
  await expect(confirmationPage.url()).toContain('/public/user/activate'); // Ensure the URL contains the activation path

});
