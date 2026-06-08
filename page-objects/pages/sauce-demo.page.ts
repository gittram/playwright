import { Page } from "@playwright/test"; // import Playwright Page type for page object typing

const SAUCE_URL = 'https://www.saucedemo.com'; // define the Sauce Demo base URL for navigation
const USERNAME = 'standard_user'; // define the Sauce Demo standard username credential
const PASSWORD = 'secret_sauce'; // define the Sauce Demo standard password credential

export class SauceDemoPage { // export the main page object class for Sauce Demo flows
    constructor(protected page: Page) {} // store the Playwright page instance in the page object

    elements = { // group element locators in a reusable object for the page object
        usernameInput: () => this.page.locator('[data-test="username"]'), // locator for username field
        passwordInput: () => this.page.locator('[data-test="password"]'), // locator for password field
        loginButton: () => this.page.locator('[data-test="login-button"]'), // locator for login button
        sortDropdown: () => this.page.locator('.product_sort_container'), // locator for inventory sort dropdown
        inventoryItemNames: () => this.page.locator('.inventory_item_name'), // locator for inventory item names
        inventoryItems: () => this.page.locator('.inventory_item'), // locator for inventory item cards
        cartBadge: () => this.page.locator('.shopping_cart_badge'), // locator for cart badge count
        burgerMenuButton: () => this.page.locator('#react-burger-menu-btn'), // locator for the side menu button
        logoutLink: () => this.page.locator('#logout_sidebar_link'), // locator for the logout link in menu
        addBackpackButton: () => this.page.locator('button[data-test="add-to-cart-sauce-labs-backpack"]'), // locator for backpack add button
        addOnesieButton: () => this.page.locator('button[data-test="add-to-cart-sauce-labs-onesie"]'), // locator for onesie add button
        removeBackpackButton: () => this.page.locator('button[data-test="remove-sauce-labs-backpack"]'), // locator for backpack remove button
        removeOnesieButton: () => this.page.locator('button[data-test="remove-sauce-labs-onesie"]'), // locator for onesie remove button
        productPrice: () => this.page.locator('.inventory_item_price'), // locator for inventory item prices
    };

    async goto() { // navigate to the Sauce Demo landing page and wait for page load
        await this.page.goto(SAUCE_URL); // navigate to Sauce Demo URL
        await this.page.waitForLoadState('load'); // wait until the page is fully loaded
    }

    async login() { // perform login with the standard Sauce Demo credentials
        await this.elements.usernameInput().fill(USERNAME); // type the username into the username field
        await this.elements.passwordInput().fill(PASSWORD); // type the password into the password field
        await this.elements.loginButton().click(); // click the login button to submit the form
        await this.page.waitForURL(/inventory.html$/); // wait until login redirects to the inventory page
    }

    async selectSort(value: string) { // select a sort option from the inventory sort dropdown
        await this.elements.sortDropdown().selectOption(value); // choose the requested sort value
    }

    async addBackpackToCart() { // add the Sauce Labs Backpack to the cart
        await this.elements.addBackpackButton().click(); // click the add-to-cart button for the backpack
    }

    async addOnesieToCart() { // add the Sauce Labs Onesie to the cart
        await this.elements.addOnesieButton().click(); // click the add-to-cart button for the onesie
    }

    async openMenu() { // open the burger menu from the inventory page
        await this.elements.burgerMenuButton().click(); // click the burger menu button
    }

    async logout() { // log out from Sauce Demo using the side menu
        await this.elements.logoutLink().click(); // click the logout link to exit the app
    }

    async getProductNames() { // read all product names visible in the inventory
        return this.elements.inventoryItemNames().allTextContents(); // return the array of inventory item names
    }

    async getProductPrices() { // read all product prices visible in the inventory
        return this.elements.productPrice().allTextContents(); // return the array of inventory item price strings
    }

    async getCartBadgeText() { // read the current cart badge count text
        return this.elements.cartBadge().textContent(); // return the cart badge content string
    }

    async getButtonText(selector: string) { // read the text of a button identified by a selector
        return this.page.locator(selector).textContent(); // return the button label text
    }
}
