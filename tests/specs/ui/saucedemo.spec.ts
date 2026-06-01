import { test, expect } from '@playwright/test';

const SAUCE_URL = 'https://www.saucedemo.com';
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

const selectors = {
  usernameInput: '[data-test="username"]',
  passwordInput: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  inventoryItemNames: '.inventory_item_name',
  sortDropdown: '.product_sort_container',
  cartBadge: '.shopping_cart_badge',
  burgerMenuButton: '#react-burger-menu-btn',
  logoutLink: '#logout_sidebar_link',
  inventoryItem: '.inventory_item',
  productPrice: '.inventory_item_price',
  addToCartBackpack: 'button[data-test="add-to-cart-sauce-labs-backpack"]',
  addToCartOnesie: 'button[data-test="add-to-cart-sauce-labs-onesie"]',
  removeOnesie: 'button[data-test="remove-sauce-labs-onesie"]',
};

async function login(page) {
  await page.goto(SAUCE_URL);
  await page.fill(selectors.usernameInput, USERNAME);
  await page.fill(selectors.passwordInput, PASSWORD);
  await page.click(selectors.loginButton);
  await expect(page).toHaveURL(/inventory.html$/);
}

async function getProductNames(page) {
  return page.locator(selectors.inventoryItemNames).allTextContents();
}

async function getProductPrices(page) {
  return page.locator(selectors.productPrice).allTextContents();
}

async function selectSort(page, value: string) {
  await page.selectOption(selectors.sortDropdown, value);
}

async function expectDropdownOption(page, expectedLabel: string, expectedValue: string) {
  const dropdown = page.locator(selectors.sortDropdown);
  await expect(dropdown).toHaveValue(expectedValue);
  await expect(dropdown.locator('option:checked')).toHaveText(expectedLabel);
}

async function expectCartBadge(page, expectedCount: string) {
  const badge = page.locator(selectors.cartBadge);
  await expect(badge).toHaveText(expectedCount);
}

async function expectButtonText(page, selector: string, expectedText: string) {
  await expect(page.locator(selector)).toHaveText(expectedText);
}

async function expectOtherProductsAreAddToCart(page, excludedNames: string[]) {
  const items = page.locator(selectors.inventoryItem);
  const count = await items.count();
  for (let i = 0; i < count; i += 1) {
    const item = items.nth(i);
    const name = await item.locator(selectors.inventoryItemNames).textContent();
    if (!name || excludedNames.some(excluded => name.trim() === excluded)) continue;
    await expect(item.locator('button')).toHaveText('Add to cart');
  }
}

async function expectStableOrder(page, first: string, second: string) {
  const names = await getProductNames(page);
  const firstIndex = names.indexOf(first);
  const secondIndex = names.indexOf(second);
  expect(firstIndex).toBeGreaterThanOrEqual(0);
  expect(secondIndex).toBeGreaterThanOrEqual(0);
  expect(firstIndex).toBeLessThan(secondIndex);
}

async function expectProductsInAlphabeticalOrder(page) {
  await expect(await getProductNames(page)).toEqual([
    'Sauce Labs Backpack',
    'Sauce Labs Bike Light',
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Fleece Jacket',
    'Sauce Labs Onesie',
    'Test.allTheThings() T-Shirt (Red)',
  ]);
}

async function expectProductsSortedByDescendingPrice(page) {
  const prices = await getProductPrices(page);
  const numeric = prices.map((value) => Number(value.replace('$', '').trim()));
  const sorted = [...numeric].sort((a, b) => b - a);
  expect(numeric).toEqual(sorted);
}

async function expectProductsSortedByAscendingPrice(page) {
  const prices = await getProductPrices(page);
  const numeric = prices.map((value) => Number(value.replace('$', '').trim()));
  const sorted = [...numeric].sort((a, b) => a - b);
  expect(numeric).toEqual(sorted);
}


test.describe('Sauce Demo inventory sorting and cart behavior', () => {
  test('Scenario 1: Default sort state after login', async ({ page }) => {
    await login(page);

    await expectDropdownOption(page, 'Name (A to Z)', 'az');
    await expectProductsInAlphabeticalOrder(page);
  });

  test('Scenario 2: Sort resets after logout and re-login', async ({ page }) => {
    await login(page);
    await selectSort(page, 'za');

    await page.click(selectors.burgerMenuButton);
    await page.click(selectors.logoutLink);
    await expect(page).toHaveURL(`${SAUCE_URL}/`);

    await login(page);
    await expectDropdownOption(page, 'Name (A to Z)', 'az');
    await expectProductsInAlphabeticalOrder(page);
  });

  test('Scenario 3: Sort works correctly with items in cart and stable equal-price order', async ({ page }) => {
    await login(page);

    await page.click(selectors.addToCartBackpack);
    await page.click(selectors.addToCartOnesie);
    await expectCartBadge(page, '2');

    await selectSort(page, 'hilo');
    await expectProductsSortedByDescendingPrice(page);
    await expectCartBadge(page, '2');
    await expectButtonText(page, selectors.addToCartBackpack.replace('add-to-cart', 'remove'), 'Remove');
    await expectButtonText(page, selectors.addToCartOnesie.replace('add-to-cart', 'remove'), 'Remove');
    await expectOtherProductsAreAddToCart(page, ['Sauce Labs Backpack', 'Sauce Labs Onesie']);

    await selectSort(page, 'lohi');
    await expectProductsSortedByAscendingPrice(page);
    await expectStableOrder(page, 'Sauce Labs Bolt T-Shirt', 'Test.allTheThings() T-Shirt (Red)');

    await selectSort(page, 'hilo');
    await expectProductsSortedByDescendingPrice(page);
    await expectStableOrder(page, 'Sauce Labs Bolt T-Shirt', 'Test.allTheThings() T-Shirt (Red)');
  });
});
