import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  const base = 'http://localhost:5173';

  try {
    // go to shop
    await page.goto(base + '/shop.html', { waitUntil: 'networkidle2' });
    // clear cart
    await page.evaluate(() => localStorage.removeItem('cart'));

    // wait for products to render and click first add-cart button
    await page.waitForSelector('.add-cart-btn');
    const buttons = await page.$$('.add-cart-btn');
    if (buttons.length === 0) throw new Error('no add-cart buttons');
    await buttons[0].click();

    // open cart modal (cart.js shows cart on add)
    await page.waitForTimeout(500);

    // navigate to checkout
    await page.goto(base + '/checkout.html', { waitUntil: 'networkidle2' });

    // read checkout total
    const totalText = await page.$eval('.checkout-total', el => el.textContent.trim());
    console.log('Checkout total:', totalText);

    // assert total non-zero
    if (!totalText || totalText === '$0.00') throw new Error('expected non-zero total');

    console.log('E2E flow success');
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('E2E failed', err);
    await browser.close();
    process.exit(2);
  }
})();
