const { test, expect } = require('@playwright/test');

test('Spree Commerce End-to-End Purchase Flow', async ({ page }) => {
	// 1. Navigate to demo store
	await page.goto('https://demo.spreecommerce.org/');
	await expect(page).toHaveURL('https://demo.spreecommerce.org/');

	// 2. Click user icon and go to Sign Up
	await page.click('//*[@id="section-21057"]/header/nav/div/div/div[3]/div[2]/button'); // user icon
	await page.click("a[href='/user/sign_up']");

	// 3. Fill Sign Up form with dummy email
	const dummyEmail = `testuser${Date.now()}@example.com`;
	await page.fill('input#user_email', dummyEmail);
	await page.fill('input#user_password', 'pass123');
	await page.fill('input#user_password_confirmation', 'pass123');

	// Click Sign Up button
	await page.click('//*[@id="new_user"]/div[4]/input');

	// 4. User is automatically logged in after signup
	await expect(page.locator('header')).toContainText(dummyEmail.split('@')[0]);

	// 5. Browse products and open first product
	const firstProduct = page.locator('h3.product-card-title').first();
	const productName = await firstProduct.textContent();
	await firstProduct.click();

	// Scroll down
	await page.evaluate(() => window.scrollBy(0, 500));

	// 6. Select size (dropdown) - choose first available size
	await page.click('button[aria-label^="Please choose Size"]'); // open dropdown
	const sizeOption = page.locator('ul[role="listbox"] li').first(); // first size
	await sizeOption.click();

	// Click Add to Cart
	await page.click("//button[span[text()='Add To Cart']]");

	// 7. Go to cart and verify product details
	await page.click('//*[@id="cart-pane-link"]/span[1]');
	const cartProductName = await page.textContent('.cart-item__description .cart-item__title');
	expect(cartProductName).toContain(productName);

	// Checkout
	await page.click('//*[@id="cart_summary"]/div/div[2]/div[2]/a');

	// 8. Fill Shipping Address
	await page.selectOption('#order_ship_address_attributes_country_id', { index: 1 });
	await page.fill('#order_ship_address_attributes_firstname', 'Test');
	await page.fill('#order_ship_address_attributes_lastname', 'Test');
	await page.fill('#order_ship_address_attributes_address1', '123 Main St');
	await page.fill('#order_ship_address_attributes_address2', 'Unit 4');
	await page.fill('#order_ship_address_attributes_city', 'Dasmarinas');
	await page.selectOption('#order_ship_address_attributes_state_id', { index: 1 });
	await page.fill('#order_ship_address_attributes_zipcode', '4114');
	await page.fill('#order_ship_address_attributes_phone', '09171234567');

	// Save and continue
	await page.click('//*[@id="checkout_form_address"]/div[2]/button');
	await page.click('//*[@id="edit_order_18457"]/div[2]/div/button');

	// 9. Select shipping method - choose first available
	await page.locator('input[name="order[shipments_attributes][0][selected_shipping_rate_id]"]').first().check();
	await page.click('//*[@id="checkout_form_delivery"]/div[2]/button');

	// 10. Fill payment info (test card)
	await page.fill('#payment-numberInput', '4111111111111111');
	await page.fill('#payment-cvcInput', '123');
	await page.fill('#payment-expiryInput', '12/30');

	// Click Pay now
	await page.click('#checkout-payment-submit');

	// 11. Verify order confirmation
	await expect(page.locator('text=Order Number')).toBeVisible();
	await expect(page.locator('text=Your order has been processed successfully')).toBeVisible();
});