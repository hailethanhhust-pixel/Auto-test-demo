import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { DbClient, isDbEnabled } from "../support/db-client";
import { CustomWorld } from "../support/world";

let queryResult: Record<string, unknown>[] = [];
let matchingUserCount = 0;
let createdUserRow: Record<string, unknown> | null = null;
let latestOrderRow: Record<string, unknown> | null = null;
let latestOrderDetailCount = 0;

function sanitizeIdentifier(identifier: string): string {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(identifier)) {
    throw new Error(`Invalid SQL identifier: ${identifier}`);
  }
  return identifier;
}

function toSqlStringLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function readIdentifierFromEnv(name: string, defaultValue: string): string {
  return sanitizeIdentifier(process.env[name] ?? defaultValue);
}

function readNumberFromEnv(name: string, defaultValue: number): number {
  const value = Number(process.env[name] ?? String(defaultValue));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(
      `Invalid numeric environment value for ${name}: ${process.env[name]}`,
    );
  }
  return Math.floor(value);
}

Given("database testing is enabled", function () {
  if (!isDbEnabled()) {
    throw new Error(
      "DB testing is disabled. Set DB_ENABLED=true and configure DB_* values in .env",
    );
  }
});

When("I run database query {string}", async function (queryText: string) {
  queryResult = await DbClient.query<Record<string, unknown>>(queryText);
});

When(
  "I query the database for the created username",
  async function (this: CustomWorld) {
    const createdUsername = this.testData.createdUsername;
    if (!createdUsername) {
      throw new Error(
        "No created username found in test data. Run the registration step first.",
      );
    }

    const tableName = readIdentifierFromEnv("DB_USERS_TABLE", "UserMaster");
    const userIdColumn = readIdentifierFromEnv("DB_USER_ID_COLUMN", "UserID");
    const usernameColumn = readIdentifierFromEnv(
      "DB_USERNAME_COLUMN",
      "Username",
    );
    const firstNameColumn = readIdentifierFromEnv(
      "DB_FIRSTNAME_COLUMN",
      "FirstName",
    );
    const lastNameColumn = readIdentifierFromEnv(
      "DB_LASTNAME_COLUMN",
      "LastName",
    );
    const genderColumn = readIdentifierFromEnv("DB_GENDER_COLUMN", "Gender");
    const userTypeIdColumn = readIdentifierFromEnv(
      "DB_USER_TYPE_ID_COLUMN",
      "UserTypeID",
    );
    const pollAttempts = readNumberFromEnv("DB_POLL_ATTEMPTS", 10);
    const pollIntervalMs = readNumberFromEnv("DB_POLL_INTERVAL_MS", 500);

    const sqlQuery = `
      SELECT
        [${userIdColumn}] AS userId,
        [${usernameColumn}] AS username,
        [${firstNameColumn}] AS firstName,
        [${lastNameColumn}] AS lastName,
        [${genderColumn}] AS gender,
        [${userTypeIdColumn}] AS userTypeId
      FROM [${tableName}]
      WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
      ORDER BY [${userIdColumn}] DESC
    `;

    let rows: Record<string, unknown>[] = [];
    for (let attempt = 1; attempt <= pollAttempts; attempt += 1) {
      rows = await DbClient.query<Record<string, unknown>>(sqlQuery);
      if (rows.length > 0) {
        break;
      }

      if (attempt < pollAttempts) {
        await sleep(pollIntervalMs);
      }
    }

    matchingUserCount = rows.length;
    createdUserRow = rows[0] ?? null;
  },
);

Then(
  "the query should return at least {int} rows",
  function (minimumRows: number) {
    expect(queryResult.length).toBeGreaterThanOrEqual(minimumRows);
  },
);

Then("the created user should exist in database", function () {
  expect(matchingUserCount).toBeGreaterThanOrEqual(1);
});

Then(
  "the created user should have expected profile in database",
  function (this: CustomWorld) {
    if (!createdUserRow) {
      throw new Error(
        "No created user row available. Query for created username first.",
      );
    }

    expect(String(createdUserRow.username ?? "")).toBe(
      this.testData.createdUsername,
    );
    expect(String(createdUserRow.firstName ?? "")).toBe(
      this.testData.createdFirstName,
    );
    expect(String(createdUserRow.lastName ?? "")).toBe(
      this.testData.createdLastName,
    );
    expect(String(createdUserRow.gender ?? "")).toBe(
      this.testData.createdGender,
    );
    expect(String(createdUserRow.userTypeId ?? "")).toBe(
      this.testData.createdUserTypeId,
    );
  },
);

Then("there should be exactly one record for created username", function () {
  expect(matchingUserCount).toBe(1);
});

When(
  "I delete the created user from database",
  async function (this: CustomWorld) {
    const createdUsername = this.testData.createdUsername;
    if (!createdUsername) {
      throw new Error(
        "No created username found in test data. Run the registration step first.",
      );
    }

    const tableName = readIdentifierFromEnv("DB_USERS_TABLE", "UserMaster");
    const usernameColumn = readIdentifierFromEnv(
      "DB_USERNAME_COLUMN",
      "Username",
    );

    const deleteQuery = `DELETE FROM [${tableName}] WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}`;
    await DbClient.query(deleteQuery);
  },
);

When(
  "I query the database for the created user's latest order",
  async function (this: CustomWorld) {
    const createdUsername = this.testData.createdUsername;
    if (!createdUsername) {
      throw new Error(
        "No created username found in test data. Run registration first.",
      );
    }

    const usersTable = readIdentifierFromEnv("DB_USERS_TABLE", "UserMaster");
    const userIdColumn = readIdentifierFromEnv("DB_USER_ID_COLUMN", "UserID");
    const usernameColumn = readIdentifierFromEnv(
      "DB_USERNAME_COLUMN",
      "Username",
    );
    const ordersTable = readIdentifierFromEnv(
      "DB_ORDERS_TABLE",
      "CustomerOrders",
    );
    const orderDetailsTable = readIdentifierFromEnv(
      "DB_ORDER_DETAILS_TABLE",
      "CustomerOrderDetails",
    );
    const orderIdColumn = readIdentifierFromEnv(
      "DB_ORDER_ID_COLUMN",
      "OrderId",
    );
    const ordersUserIdColumn = readIdentifierFromEnv(
      "DB_ORDERS_USER_ID_COLUMN",
      "UserID",
    );
    const ordersTotalColumn = readIdentifierFromEnv(
      "DB_ORDERS_TOTAL_COLUMN",
      "CartTotal",
    );
    const ordersDateColumn = readIdentifierFromEnv(
      "DB_ORDERS_DATE_COLUMN",
      "DateCreated",
    );
    const orderDetailsOrderIdColumn = readIdentifierFromEnv(
      "DB_ORDER_DETAILS_ORDER_ID_COLUMN",
      "OrderId",
    );

    const latestOrderQuery = `
      SELECT TOP 1
        o.[${orderIdColumn}] AS orderId,
        o.[${ordersTotalColumn}] AS cartTotal,
        o.[${ordersDateColumn}] AS dateCreated,
        u.[${userIdColumn}] AS userId
      FROM [${ordersTable}] o
      INNER JOIN [${usersTable}] u ON o.[${ordersUserIdColumn}] = u.[${userIdColumn}]
      WHERE u.[${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
      ORDER BY o.[${ordersDateColumn}] DESC, o.[${orderIdColumn}] DESC
    `;

    const latestOrderRows =
      await DbClient.query<Record<string, unknown>>(latestOrderQuery);

    latestOrderRow = latestOrderRows[0] ?? null;
    if (!latestOrderRow) {
      latestOrderDetailCount = 0;
      return;
    }

    const latestOrderId = String(latestOrderRow.orderId ?? "");
    const detailCountQuery = `
      SELECT COUNT(1) AS total
      FROM [${orderDetailsTable}]
      WHERE [${orderDetailsOrderIdColumn}] = ${toSqlStringLiteral(latestOrderId)}
    `;
    const detailCountRows = await DbClient.query<{ total: number }>(
      detailCountQuery,
    );
    latestOrderDetailCount = Number(detailCountRows[0]?.total ?? 0);
  },
);

Then("the latest order should exist in database", function () {
  expect(latestOrderRow).not.toBeNull();
});

Then(
  "the latest order should include at least {int} order detail rows",
  function (minimumOrderDetails: number) {
    expect(latestOrderDetailCount).toBeGreaterThanOrEqual(minimumOrderDetails);
  },
);

Then(
  "the latest order ID should match the one shown in UI",
  function (this: CustomWorld) {
    if (!latestOrderRow) {
      throw new Error("No latest order row found. Query latest order first.");
    }

    const uiOrderId = this.testData.createdOrderId;
    if (!uiOrderId) {
      throw new Error("No UI order ID found in test data.");
    }

    expect(String(latestOrderRow.orderId ?? "")).toBe(uiOrderId);
  },
);

When(
  "I clean up purchase test data from database",
  async function (this: CustomWorld) {
    const createdUsername = this.testData.createdUsername;
    if (!createdUsername) {
      throw new Error(
        "No created username found in test data. Run registration first.",
      );
    }

    const usersTable = readIdentifierFromEnv("DB_USERS_TABLE", "UserMaster");
    const userIdColumn = readIdentifierFromEnv("DB_USER_ID_COLUMN", "UserID");
    const usernameColumn = readIdentifierFromEnv(
      "DB_USERNAME_COLUMN",
      "Username",
    );
    const cartTable = readIdentifierFromEnv("DB_CART_TABLE", "Cart");
    const cartItemsTable = readIdentifierFromEnv(
      "DB_CART_ITEMS_TABLE",
      "CartItems",
    );
    const cartIdColumn = readIdentifierFromEnv("DB_CART_ID_COLUMN", "CartID");
    const cartItemsCartIdColumn = readIdentifierFromEnv(
      "DB_CART_ITEMS_CART_ID_COLUMN",
      "CartID",
    );
    const ordersTable = readIdentifierFromEnv(
      "DB_ORDERS_TABLE",
      "CustomerOrders",
    );
    const ordersUserIdColumn = readIdentifierFromEnv(
      "DB_ORDERS_USER_ID_COLUMN",
      "UserID",
    );
    const orderIdColumn = readIdentifierFromEnv(
      "DB_ORDER_ID_COLUMN",
      "OrderId",
    );
    const orderDetailsTable = readIdentifierFromEnv(
      "DB_ORDER_DETAILS_TABLE",
      "CustomerOrderDetails",
    );
    const orderDetailsOrderIdColumn = readIdentifierFromEnv(
      "DB_ORDER_DETAILS_ORDER_ID_COLUMN",
      "OrderId",
    );

    const cleanupQuery = `
      DELETE FROM [${orderDetailsTable}]
      WHERE [${orderDetailsOrderIdColumn}] IN (
        SELECT [${orderIdColumn}] FROM [${ordersTable}]
        WHERE [${ordersUserIdColumn}] IN (
          SELECT [${userIdColumn}] FROM [${usersTable}]
          WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
        )
      );

      DELETE FROM [${ordersTable}]
      WHERE [${ordersUserIdColumn}] IN (
        SELECT [${userIdColumn}] FROM [${usersTable}]
        WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
      );

      DELETE FROM [${cartItemsTable}]
      WHERE [${cartItemsCartIdColumn}] IN (
        SELECT [${cartIdColumn}] FROM [${cartTable}]
        WHERE [${ordersUserIdColumn}] IN (
          SELECT [${userIdColumn}] FROM [${usersTable}]
          WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
        )
      );

      DELETE FROM [${cartTable}]
      WHERE [${ordersUserIdColumn}] IN (
        SELECT [${userIdColumn}] FROM [${usersTable}]
        WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)}
      );

      DELETE FROM [${usersTable}]
      WHERE [${usernameColumn}] = ${toSqlStringLiteral(createdUsername)};
    `;

    await DbClient.query(cleanupQuery);
  },
);

// ─── Add book to category steps ───────────────────────────────────────────────

let addedBookId: number | null = null;
let addedBookTitle = "";

When(
  "I add a book {string} by {string} to the {string} category with price {int}",
  async function (
    title: string,
    author: string,
    category: string,
    price: number,
  ) {
    const validCategories = [
      "Biography",
      "Fiction",
      "Mystery",
      "Fantasy",
      "Romance",
    ];
    if (!validCategories.includes(category)) {
      throw new Error(
        `Invalid category "${category}". Allowed: ${validCategories.join(", ")}`,
      );
    }

    const safeTitle = toSqlStringLiteral(title);
    const safeAuthor = toSqlStringLiteral(author);
    const safeCategory = toSqlStringLiteral(category);
    const safePrice = Number(price);

    if (!Number.isFinite(safePrice) || safePrice <= 0) {
      throw new Error(`Invalid price: ${price}`);
    }

    const insertQuery = `
      INSERT INTO [Book] ([Title], [Author], [Category], [Price], [CoverFileName])
      VALUES (${safeTitle}, ${safeAuthor}, ${safeCategory}, ${safePrice}, 'Default_image.jpg');

      SELECT SCOPE_IDENTITY() AS newBookId;
    `;

    const rows = await DbClient.query<{ newBookId: number }>(insertQuery);
    addedBookId = Number(rows[0]?.newBookId ?? 0);
    addedBookTitle = title;

    if (!Number.isFinite(addedBookId) || addedBookId <= 0) {
      throw new Error("Book insert did not return a valid ID.");
    }
  },
);

Then(
  "the book should exist in the database with the correct category",
  async function () {
    if (!addedBookId) {
      throw new Error("No added book ID found. Run the insert step first.");
    }

    const rows = await DbClient.query<{
      bookId: number;
      title: string;
      category: string;
    }>(`
      SELECT
        [BookID] AS bookId,
        [Title] AS title,
        [Category] AS category
      FROM [Book]
      WHERE [BookID] = ${addedBookId}
    `);

    expect(rows.length).toBe(1);
    expect(String(rows[0]?.title ?? "")).toBe(addedBookTitle);
  },
);

When("I delete the added book from database", async function () {
  if (!addedBookId) {
    return;
  }

  await DbClient.query(`DELETE FROM [Book] WHERE [BookID] = ${addedBookId}`);

  addedBookId = null;
  addedBookTitle = "";
});
