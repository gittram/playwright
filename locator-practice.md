# Saucedemo Locator Practice

## 1. Shopping cart link/icon
- CSS: `.shopping_cart_link`
- XPath: `//a[contains(@class, "shopping_cart_link")]`

## 2. All "Add to cart" buttons
- CSS: `button[data-test^="add-to-cart"]`
- XPath: `//button[starts-with(@data-test, "add-to-cart")]
`

## 3. Sort dropdown
- CSS: `select.product_sort_container`
- XPath: `//select[@class="product_sort_container"]`

## 4. All product images
- CSS: `.inventory_item_img img`
- XPath: `//div[@class="inventory_item_img"]//img`

## 5. Items whose price contains "$15.99"
- CSS: `div.inventory_item_price:has-text("$15.99")`
- XPath: `//div[contains(@class, "inventory_item_price") and contains(normalize-space(.), "$15.99")]`

## 6. "Add to cart" button for "Sauce Labs Backpack"
- CSS: `button[data-test="add-to-cart-sauce-labs-backpack"]`
- XPath: `//div[.//div[@class="inventory_item_name" and normalize-space()="Sauce Labs Backpack"]]//button[contains(@data-test, "add-to-cart")]`

## 7. "Remove" button after adding "Sauce Labs Onesie" to cart
- CSS: `button[data-test="remove-sauce-labs-onesie"]`
- XPath: `//div[.//div[@class="inventory_item_name" and normalize-space()="Sauce Labs Onesie"]]//button[normalize-space(.)="Remove"]`

## 8. All buttons with `data-test` starting with "add-to-cart"
- CSS: `button[data-test^="add-to-cart"]`
- XPath: `//button[starts-with(@data-test, "add-to-cart")]`

## 9. All product names that do NOT contain "Sauce Labs"
- CSS: `div.inventory_item_name:not(:has-text("Sauce Labs"))`
- XPath: `//div[@class="inventory_item_name" and not(contains(., "Sauce Labs"))]`

## 10. A product's image by matching alt text partially
- CSS: `img[alt*="Backpack"]`
- XPath: `//img[contains(@alt, "Backpack")]`
