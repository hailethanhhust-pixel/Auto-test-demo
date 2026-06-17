import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { LoginPage } from "../pages/login-page";
import { RegisterPage } from "../pages/register-page";
import { HomePage } from "../pages/home-page";
import { ShoppingCart } from "../pages/shopping-cart";
import { CheckoutPage } from "../pages/checkout-page";
import { MyOrdersPage } from "../pages/my-orders-page";
import { DbClient } from "../support/db-client";

let loginPage: LoginPage;
let registerPage: RegisterPage;
let homePage: HomePage;
let shoppingCartPage: ShoppingCart;
let checkoutPage: CheckoutPage;
let myOrdersPage: MyOrdersPage;

let latestOrderApiStatus = 0;
let latestOrderApiBody: unknown = null;

function getApiBaseUrl(): string {
  return process.env.API_BASE_URL ?? "https://localhost:5001";
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const payload = token.split(".")[1];
  const decoded = Buffer.from(payload, "base64url").toString("utf-8");
  return JSON.parse(decoded) as Record<string, unknown>;
}

async function getCreatedUserAuth(this: CustomWorld): Promise<{
  token: string;
  userId: number;
}> {
  const createdUsername = this.testData.createdUsername;
  const createdPassword = this.testData.createdPassword;

  if (!createdUsername || !createdPassword) {
    throw new Error("Created user credentials are missing in world test data.");
  }

  if (getApiBaseUrl().startsWith("https://localhost")) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  }

  const loginResponse = await fetch(`${getApiBaseUrl()}/api/Login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      username: createdUsername,
      password: createdPassword,
    }),
  });

  if (loginResponse.status !== 200) {
    throw new Error(
      `Login API failed during purchase flow: ${loginResponse.status}`,
    );
  }

  const loginJson = (await loginResponse.json()) as {
    token?: string;
  };
  const token = loginJson.token;
  if (!token) {
    throw new Error("Login API did not return token.");
  }

  const jwtPayload = decodeJwtPayload(token);
  const userId = Number(jwtPayload.userId);
  if (!Number.isFinite(userId) || userId <= 0) {
    throw new Error("Unable to parse userId from JWT token payload.");
  }

  this.testData.createdUserId = String(userId);

  return { token, userId };
}

async function ensureCatalogHasBook(): Promise<number> {
  const rows = await DbClient.query<{ bookId: number }>(`
    IF NOT EXISTS (SELECT 1 FROM [Book])
    BEGIN
      INSERT INTO [Book] ([Title], [Author], [Category], [Price], [CoverFileName])
      VALUES ('Automation Test Book', 'Copilot', 'Fiction', 199.00, 'Default_image.jpg')
    END

    UPDATE [Book]
    SET [CoverFileName] = 'Default_image.jpg'
    WHERE [CoverFileName] IS NULL OR LTRIM(RTRIM([CoverFileName])) = ''

    SELECT TOP 1 [BookID] AS bookId
    FROM [Book]
    ORDER BY [BookID] ASC
  `);

  const bookId = Number(rows[0]?.bookId ?? 0);
  if (!Number.isFinite(bookId) || bookId <= 0) {
    throw new Error("Unable to seed or locate a valid book in Book table.");
  }

  return bookId;
}

async function getFirstAvailableBook(): Promise<{
  bookId: number;
  title: string;
  price: number;
}> {
  const seededBookId = await ensureCatalogHasBook();
  const rows = await DbClient.query<{
    bookId: number;
    title: string;
    price: number;
  }>(`
    SELECT TOP 1
      [BookID] AS bookId,
      [Title] AS title,
      [Price] AS price
    FROM [Book]
    WHERE [BookID] = ${seededBookId}
    ORDER BY [BookID] ASC
  `);

  const bookId = Number(rows[0]?.bookId ?? 0);
  const price = Number(rows[0]?.price ?? 0);
  const title = String(rows[0]?.title ?? "Automation Test Book");

  if (!Number.isFinite(bookId) || bookId <= 0) {
    throw new Error("No available book found to purchase.");
  }

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Selected book has invalid price for purchase flow.");
  }

  return { bookId, title, price };
}

Given(
  "I have a newly registered user for purchase flow",
  async function (this: CustomWorld) {
    registerPage = new RegisterPage(this.page);
    loginPage = new LoginPage(this.page);
    homePage = new HomePage(this.page);
    shoppingCartPage = new ShoppingCart(this.page);
    checkoutPage = new CheckoutPage(this.page);
    myOrdersPage = new MyOrdersPage(this.page);

    const uniqueId = Date.now();
    const createdUsername = `e2euser${uniqueId}`;
    const createdPassword = "Pass@123";

    this.testData.createdUsername = createdUsername;
    this.testData.createdPassword = createdPassword;
    this.testData.createdFirstName = "Play";
    this.testData.createdLastName = "Wright";
    this.testData.createdGender = "Male";
    this.testData.createdUserTypeId = "2";

    await registerPage.open();
    await registerPage.registerNewUser(createdUsername, createdPassword);
    await expect(this.page).toHaveURL(/\/login$/, { timeout: 45_000 });
  },
);

When("I login with the created user", async function (this: CustomWorld) {
  const createdUsername = this.testData.createdUsername;
  const createdPassword = this.testData.createdPassword;

  if (!createdUsername || !createdPassword) {
    throw new Error("Created user credentials are missing in world test data.");
  }

  await loginPage.login(createdUsername, createdPassword);
  await homePage.assertOnHomePage();
});

When(
  "I add the first available book to the cart",
  async function (this: CustomWorld) {
    const addedViaUi = await homePage.addFirstVisibleBookToCart();
    if (addedViaUi) {
      return;
    }

    const { userId } = await getCreatedUserAuth.call(this);
    const booksResponse = await fetch(`${getApiBaseUrl()}/api/Book`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (booksResponse.status !== 200) {
      throw new Error(
        `Book API failed during cart setup: ${booksResponse.status}`,
      );
    }

    const books = (await booksResponse.json()) as Array<{ bookId?: number }>;
    let firstBookId = Number(books[0]?.bookId ?? 0);
    if (!Number.isFinite(firstBookId) || firstBookId <= 0) {
      firstBookId = await ensureCatalogHasBook();
    }

    const addToCartResponse = await fetch(
      `${getApiBaseUrl()}/api/ShoppingCart/AddToCart/${userId}/${firstBookId}`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (addToCartResponse.status !== 200) {
      throw new Error(
        `Add-to-cart API fallback failed: ${addToCartResponse.status}`,
      );
    }
  },
);

When(
  "I place an order for the first available book via API",
  async function (this: CustomWorld) {
    const { token, userId } = await getCreatedUserAuth.call(this);
    const book = await getFirstAvailableBook();

    this.testData.purchasedBookId = String(book.bookId);
    this.testData.purchasedBookTitle = book.title;
    this.testData.purchasedBookPrice = String(book.price);

    const createOrderResponse = await fetch(
      `${getApiBaseUrl()}/api/CheckOut/${userId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderDetails: [
            {
              book: {
                bookId: book.bookId,
                title: book.title,
                price: book.price,
              },
              quantity: 1,
            },
          ],
          cartTotal: book.price,
        }),
      },
    );

    if (createOrderResponse.status !== 200) {
      throw new Error(
        `Checkout API failed during purchase flow: ${createOrderResponse.status}`,
      );
    }

    const ordersResponse = await fetch(
      `${getApiBaseUrl()}/api/Order/${userId}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (ordersResponse.status !== 200) {
      throw new Error(
        `Orders API failed after order placement: ${ordersResponse.status}`,
      );
    }

    const orders = (await ordersResponse.json()) as Array<{ orderId?: string }>;
    const latestOrderId = String(orders[0]?.orderId ?? "").trim();
    if (!latestOrderId) {
      throw new Error("Orders API returned no order ID after checkout.");
    }

    this.testData.createdOrderId = latestOrderId;
  },
);

When("I open My Orders page", async function (this: CustomWorld) {
  await myOrdersPage.open();
});

When("I open the shopping cart", async function (this: CustomWorld) {
  await shoppingCartPage.open();
  await shoppingCartPage.assertOnShoppingCartPage();
});

When(
  "I proceed to checkout from shopping cart",
  async function (this: CustomWorld) {
    await shoppingCartPage.clickCheckout();
    await checkoutPage.assertOnCheckoutPage();
  },
);

When(
  "I place the order with shipping details",
  async function (this: CustomWorld) {
    await checkoutPage.placeOrder({
      name: "Playwright Tester",
      addressLine1: "123 Test Street",
      addressLine2: "Automation Block",
      pincode: "560001",
      state: "Karnataka",
    });
    await expect(this.page).toHaveURL(/\/myorders$/, { timeout: 30_000 });
  },
);

Then(
  "I should see the newly placed order in My Orders",
  async function (this: CustomWorld) {
    await myOrdersPage.assertVisible();

    const createdOrderId = this.testData.createdOrderId;
    if (!createdOrderId) {
      throw new Error("No created order ID found in world test data.");
    }

    await myOrdersPage.assertOrderVisible(createdOrderId);
  },
);

When("I fetch created user orders via API", async function (this: CustomWorld) {
  const { token, userId } = await getCreatedUserAuth.call(this);

  const orderResponse = await fetch(`${getApiBaseUrl()}/api/Order/${userId}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  latestOrderApiStatus = orderResponse.status;
  latestOrderApiBody = await orderResponse.json();
});

Then(
  "the orders API should return the latest created order",
  function (this: CustomWorld) {
    expect(latestOrderApiStatus).toBe(200);
    expect(Array.isArray(latestOrderApiBody)).toBeTruthy();

    const createdOrderId = this.testData.createdOrderId;
    if (!createdOrderId) {
      throw new Error("No created order ID found in world test data.");
    }

    const orders = latestOrderApiBody as Array<{ orderId?: string }>;
    const orderIds = orders.map((order) => String(order.orderId ?? ""));
    expect(orderIds).toContain(createdOrderId);
  },
);
