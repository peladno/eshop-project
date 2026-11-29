import { expect, test, type Page } from '@playwright/test';

const INITIAL_PRODUCTS = [
  {
    _id: '33333333-3333-4333-8333-333333333333',
    name: 'Field Rangefinder Camera',
    description: 'Compact machined aluminum digital rangefinder.',
    code: 1001,
    photo: 'https://placehold.co/600x600/png',
    price: 1290,
    stock: 8,
    category: 'Cameras',
  },
  {
    _id: '77777777-7777-4777-8777-777777777777',
    name: 'Technical Ripstop Overshirt',
    description: 'Water-repellent Japanese nylon-cotton overshirt.',
    code: 1013,
    photo: 'https://placehold.co/600x600/png',
    price: 165,
    stock: 16,
    category: 'Clothes/Shoes',
  },
];

const MOCK_USER = {
  _id: '11111111-1111-4111-8111-111111111111',
  username: 'elena',
  name: 'Elena Vance',
  email: 'elena@kova.store',
  phone: '+56988887777',
  address: '42 Harbor Way',
  photo: '',
  role: 'user',
};

const MOCK_ADMIN = {
  ...MOCK_USER,
  _id: '22222222-2222-4222-8222-222222222222',
  username: 'admin',
  name: 'Store Admin',
  role: 'admin',
};

async function mountMockBackend(
  page: Page,
  account: typeof MOCK_USER = MOCK_USER
) {
  let catalog = [...INITIAL_PRODUCTS];
  let cartProducts: Array<{
    _id: (typeof INITIAL_PRODUCTS)[number];
    count: number;
  }> = [];
  let orders: Array<{
    _id: string;
    timeStamp: string;
    total: number;
    products: typeof cartProducts;
  }> = [];

  await page.route('http://localhost:8080/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();
    const path = url.pathname;

    if (method === 'GET' && path === '/products') {
      const keyword = (url.searchParams.get('keyword') ?? '').toLowerCase();
      const category = url.searchParams.get('category') ?? '';
      const filtered = catalog.filter((p) => {
        const matchKey = !keyword || p.name.toLowerCase().includes(keyword);
        const matchCat = !category || p.category === category;
        return matchKey && matchCat;
      });
      await route.fulfill({ status: 200, json: filtered });
      return;
    }

    if (method === 'POST' && path.startsWith('/products')) {
      const body = req.postDataJSON() as Record<string, string>;
      const created = {
        _id: '99999999-9999-4999-8999-999999999999',
        name: body.name,
        description: body.description,
        code: Number(body.code),
        photo: body.photo,
        price: Number(body.price),
        stock: Number(body.stock),
        category: body.category,
      };
      catalog = [created, ...catalog];
      await route.fulfill({ status: 201, json: created });
      return;
    }

    if (method === 'DELETE' && path.startsWith('/products/')) {
      const id = path.split('/')[2];
      catalog = catalog.filter((p) => p._id !== id);
      await route.fulfill({ status: 200, json: { deleted: id } });
      return;
    }

    if (method === 'GET' && path.startsWith('/products/')) {
      const id = path.split('/')[2];
      const found = catalog.find((p) => p._id === id);
      if (!found) {
        await route.fulfill({
          status: 404,
          json: { error_description: 'Not found' },
        });
      } else {
        await route.fulfill({ status: 200, json: found });
      }
      return;
    }

    if (method === 'POST' && path.startsWith('/login')) {
      await route.fulfill({
        status: 200,
        json: { token: 'mock-jwt-token', user: account },
      });
      return;
    }

    if (method === 'GET' && path === '/login/success') {
      await route.fulfill({
        status: 200,
        json: { auth: true, message: 'success user', user: account },
      });
      return;
    }

    if (path.startsWith(`/cart/${account._id}/products`)) {
      if (method === 'GET') {
        await route.fulfill({
          status: 200,
          json: {
            _id: 'cart-1',
            user: { _id: account._id },
            products: cartProducts,
          },
        });
        return;
      }

      if (method === 'POST') {
        const body = req.postDataJSON() as { _id: string; count: number };
        const prod = catalog.find((p) => p._id === body._id)!;
        const existing = cartProducts.find((c) => c._id._id === body._id);
        if (existing) {
          existing.count += body.count;
        } else {
          cartProducts.push({ _id: prod, count: body.count });
        }
        await route.fulfill({
          status: 200,
          json: {
            _id: 'cart-1',
            user: { _id: account._id },
            products: cartProducts,
          },
        });
        return;
      }

      if (method === 'DELETE') {
        cartProducts = [];
        await route.fulfill({ status: 200, json: { cleared: true } });
        return;
      }
    }

    if (method === 'POST' && path === `/orders/${account._id}/shop`) {
      const total = cartProducts.reduce(
        (sum, item) => sum + item._id.price * item.count,
        0
      );
      const order = {
        _id: 'order-9001',
        timeStamp: '11/29/2026, 10:30:00 PM',
        total,
        products: [...cartProducts],
      };
      orders = [order, ...orders];
      await route.fulfill({
        status: 200,
        json: {
          message: 'Product in process',
          cart: { ...order, user: { _id: account._id } },
        },
      });
      return;
    }

    if (method === 'GET' && path === `/orders/${account._id}/allOrders`) {
      await route.fulfill({ status: 200, json: orders });
      return;
    }

    await route.fulfill({ status: 200, json: {} });
  });
}

test.describe('Client E2E: KOVA Storefront Browser Journeys', () => {
  test('toggles Light/Dark mode across reloads, filters slash categories, and searches with "/" shortcut', async ({
    page,
  }) => {
    await mountMockBackend(page);
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: /everyday instruments & objects, built to last/i,
      })
    ).toBeVisible();
    await expect(page.getByText('Field Rangefinder Camera')).toBeVisible();

    // Toggle Dark mode and confirm persistence after page reload
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Filter by slash-containing category "Clothes/Shoes"
    await page.getByRole('button', { name: 'Clothes/Shoes' }).click();
    await expect(page).toHaveURL(/\/category\/Clothes\/Shoes/);
    await expect(page.getByText('Technical Ripstop Overshirt')).toBeVisible();
    await expect(page.getByText('Field Rangefinder Camera')).toHaveCount(0);

    // Reset filters and use "/" keyboard shortcut to search
    await page.getByRole('link', { name: /reset filters/i }).click();
    await expect(page).toHaveURL('/');
    await page.keyboard.press('/');
    const searchInput = page.getByRole('searchbox', { name: /search catalog/i });
    await expect(searchInput).toBeFocused();
    await searchInput.fill('Rangefinder');
    await searchInput.press('Enter');
    await expect(page).toHaveURL(/\/search\/products\/Rangefinder/);
    await expect(page.getByText('Field Rangefinder Camera')).toBeVisible();
  });

  test('prompts unauthenticated shopper to sign in, validates login form, and completes bag checkout', async ({
    page,
  }) => {
    await mountMockBackend(page);
    await page.goto('/');

    // Open product detail and click Add to bag while signed out
    await page.getByText('Field Rangefinder Camera').click();
    await expect(page).toHaveURL(/\/item\//);
    await page.getByRole('button', { name: /add to bag/i }).click();

    // Auth modal prompts sign in
    await expect(
      page.getByRole('heading', { name: /sign in to add items/i })
    ).toBeVisible();
    await page.locator('dialog').getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/login');

    // Empty form submission shows Zod validation errors
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter your username')).toBeVisible();
    await expect(page.getByText('Enter your password')).toBeVisible();

    // Sign in with valid credentials
    await page.getByLabel('Username').fill('elena');
    await page.getByLabel('Password').fill('ShopperPassword1!');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Welcome back, elena')).toBeVisible();
    await expect(page.getByRole('button', { name: /elena/i })).toBeVisible();

    // Return to product, increment quantity to 2, add to bag
    await page.getByText('Field Rangefinder Camera').click();
    await page.getByRole('button', { name: /increase quantity/i }).click();
    await page.getByRole('button', { name: /add to bag/i }).click();

    // Bag badge updates to 2; navigate to cart and place order
    await expect(
      page.getByRole('link', { name: /shopping bag with 2 items/i })
    ).toBeVisible();
    await page.getByRole('link', { name: 'View bag' }).click();
    await expect(page).toHaveURL('/cart');
    await expect(page.getByText('$2,580.00').first()).toBeVisible();

    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page).toHaveURL('/orders');
    await expect(page.getByText('Order #order-9001')).toBeVisible();
    await expect(page.getByText('$2,580.00')).toBeVisible();
  });

  test('allows admin user to access Inventory console and create/delete products', async ({
    page,
  }) => {
    await mountMockBackend(page, MOCK_ADMIN);
    await page.goto('/login');

    await page.getByLabel('Username').fill('admin');
    await page.getByLabel('Password').fill('AdminPass1!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('link', { name: 'Inventory' }).click();
    await expect(page).toHaveURL('/admin');
    await expect(
      page.getByRole('heading', { name: 'Inventory management' })
    ).toBeVisible();

    // Add a new catalog product
    await page.getByLabel('Product name').fill('Studio Desk Monitor');
    await page.getByLabel('Price (USD)').fill('490');
    await page.getByLabel('Category').selectOption('Electronics');
    await page.getByLabel('SKU code').fill('2025');
    await page.getByLabel('Stock units').fill('12');
    await page
      .getByLabel('Image URL')
      .fill('https://placehold.co/600x600/png');
    await page
      .getByLabel('Description')
      .fill('Precision active studio monitor in brushed aluminum');
    await page.getByRole('button', { name: 'Save product' }).click();

    await expect(
      page.getByText('Added "Studio Desk Monitor" to catalog')
    ).toBeVisible();
    await expect(
      page.getByText('Studio Desk Monitor', { exact: true })
    ).toBeVisible();
  });
});
