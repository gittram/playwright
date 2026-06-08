import { test, expect } from '@playwright/test'; // import Playwright test runner and assertion helpers
import { SauceDemoPage } from 'page-objects/pages/sauce-demo.page'; // import the Sauce Demo page object class

const expectedAlphabeticalNames = [ // define the expected default inventory names in alphabetical order
    'Sauce Labs Backpack', // expected first product name
    'Sauce Labs Bike Light', // expected second product name
    'Sauce Labs Bolt T-Shirt', // expected third product name
    'Sauce Labs Fleece Jacket', // expected fourth product name
    'Sauce Labs Onesie', // expected fifth product name
    'Test.allTheThings() T-Shirt (Red)', // expected sixth product name
];

function normalizePrices(prices: string[]) { // convert price strings into numeric values for comparison
    return prices.map((price) => Number(price.replace('$', '').trim())); // remove dollar sign and parse numbers
}

async function expectProductsSortedByDescendingPrice(page: SauceDemoPage) { // verify products are ordered by price descending
    const prices = normalizePrices(await page.getProductPrices()); // get numeric price list from the page
    const sorted = [...prices].sort((a, b) => b - a); // create a descending sorted copy for comparison
    expect(prices).toEqual(sorted); // assert the actual order matches descending sort
}

async function expectProductsSortedByAscendingPrice(page: SauceDemoPage) { // verify products are ordered by price ascending
    const prices = normalizePrices(await page.getProductPrices()); // get numeric price list from the page
    const sorted = [...prices].sort((a, b) => a - b); // create an ascending sorted copy for comparison
    expect(prices).toEqual(sorted); // assert the actual order matches ascending sort
}

async function expectStableOrder(page: SauceDemoPage, first: string, second: string) { // verify two products remain in stable order
    const names = await page.getProductNames(); // capture the current inventory product names
    const firstIndex = names.indexOf(first); // locate the first product position
    const secondIndex = names.indexOf(second); // locate the second product position
    expect(firstIndex).toBeGreaterThanOrEqual(0); // assert first product exists
    expect(secondIndex).toBeGreaterThanOrEqual(0); // assert second product exists
    expect(firstIndex).toBeLessThan(secondIndex); // assert first product appears before second product
}

async function expectOtherProductsAreAddToCart(page: SauceDemoPage, excludedNames: string[]) { // verify all non-excluded products still show Add to cart
    const items = page.elements.inventoryItems(); // get all inventory item cards
    const count = await items.count(); // count how many inventory items are present
    for (let index = 0; index < count; index += 1) { // iterate over each inventory item card
        const item = items.nth(index); // select the current inventory item card
        const name = await item.locator('.inventory_item_name').textContent(); // read the product name for the current card
        if (!name || excludedNames.includes(name.trim())) { // skip products that are explicitly excluded
            continue; // continue to the next item card
        }
        await expect(item.locator('button')).toHaveText('Add to cart'); // verify the button text is Add to cart for other products
    }
}

test.describe('Sauce Demo page object model automation', () => { // group Sauce Demo tests for page object validation
    test('Scenario 1: Verify default sort state after login', async ({ page }) => { // test default sort state after logging in
        const sauceDemo = new SauceDemoPage(page); // instantiate the Sauce Demo page object
        await sauceDemo.goto(); // navigate to the Sauce Demo login page
        await sauceDemo.login(); // perform login using the page object
        await expect(sauceDemo.elements.sortDropdown().locator('option:checked')).toHaveText('Name (A to Z)'); // assert default sort selection is alphabetical
        await expect(await sauceDemo.getProductNames()).toEqual(expectedAlphabeticalNames); // assert product names appear in alphabetical order
    });

    test('Scenario 2: Sort resets after logout and re-login', async ({ page }) => { // test sort persistence after logout and re-login
        const sauceDemo = new SauceDemoPage(page); // instantiate the Sauce Demo page object
        await sauceDemo.goto(); // open the Sauce Demo login page
        await sauceDemo.login(); // login with standard credentials
        await sauceDemo.selectSort('za'); // change sort order to reverse alphabetical
        await sauceDemo.openMenu(); // open the burger menu to reveal logout option
        await sauceDemo.logout(); // perform logout from the application
        await expect(page).toHaveURL(/saucedemo\.com\/$/); // verify the app returned to the login page URL

        await sauceDemo.login(); // login again after logout
        await expect(sauceDemo.elements.sortDropdown().locator('option:checked')).toHaveText('Name (A to Z)'); // assert sort resets to alphabetical after re-login
        await expect(await sauceDemo.getProductNames()).toEqual(expectedAlphabeticalNames); // assert inventory returns to default alphabetical order
    });

    test('Scenario 3: Cart count persists while sorting and stable equal-price order holds', async ({ page }) => { // test cart persistence and sort stability with equal prices
        const sauceDemo = new SauceDemoPage(page); // instantiate the Sauce Demo page object
        await sauceDemo.goto(); // open the Sauce Demo login page
        await sauceDemo.login(); // login with standard credentials
        await sauceDemo.addBackpackToCart(); // add the backpack item to the cart
        await sauceDemo.addOnesieToCart(); // add the onesie item to the cart
        await expect(sauceDemo.elements.cartBadge()).toHaveText('2'); // assert cart badge shows two items

        await sauceDemo.selectSort('hilo'); // sort inventory by price from high to low
        await expectProductsSortedByDescendingPrice(sauceDemo); // verify descending price order after sort
        await expect(sauceDemo.elements.cartBadge()).toHaveText('2'); // verify cart badge still shows two items after sorting
        await expect(sauceDemo.elements.removeBackpackButton()).toHaveText('Remove'); // assert backpack remove button is visible after adding to cart
        await expect(sauceDemo.elements.removeOnesieButton()).toHaveText('Remove'); // assert onesie remove button is visible after adding to cart
        await expectOtherProductsAreAddToCart(sauceDemo, ['Sauce Labs Backpack', 'Sauce Labs Onesie']); // assert other products still show Add to cart

        await sauceDemo.selectSort('lohi'); // sort inventory by price from low to high
        await expectProductsSortedByAscendingPrice(sauceDemo); // verify ascending price order after sorting low to high
        await expectStableOrder(sauceDemo, 'Sauce Labs Bolt T-Shirt', 'Test.allTheThings() T-Shirt (Red)'); // verify stable order for equal-price items in ascending sort

        await sauceDemo.selectSort('hilo'); // sort inventory again by high to low
        await expectProductsSortedByDescendingPrice(sauceDemo); // verify descending price order again
        await expectStableOrder(sauceDemo, 'Sauce Labs Bolt T-Shirt', 'Test.allTheThings() T-Shirt (Red)'); // verify stable order still holds after second sort
    });
});
