// Bootstrap script: creates BookDB and UserMaster table in local SQL Server
// Run with: node --loader ts-node/esm scripts/bootstrap-db.ts
// or:       ts-node scripts/bootstrap-db.ts

import sql from "mssql";

const SA_PASSWORD = process.env.SA_PASSWORD ?? "YourStrong!Pass123";

const masterConfig = {
  server: "localhost",
  port: 1433,
  user: "sa",
  password: SA_PASSWORD,
  database: "master",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function run(): Promise<void> {
  console.log("Connecting to SQL Server...");
  const pool = await sql.connect(masterConfig);

  console.log("Creating BookDB...");
  await pool.request().query(`
    IF DB_ID('BookDB') IS NULL
      CREATE DATABASE BookDB;
  `);

  await pool.close();

  const bookDbConfig = { ...masterConfig, database: "BookDB" };
  const pool2 = await sql.connect(bookDbConfig);

  console.log("Creating all BookCart tables...");

  await pool2.request().query(`
    IF OBJECT_ID('dbo.Categories','U') IS NULL
    BEGIN
      CREATE TABLE Categories (
        CategoryID INT IDENTITY(1,1) PRIMARY KEY,
        CategoryName VARCHAR(20) NOT NULL
      );
      INSERT INTO Categories VALUES ('Biography');
      INSERT INTO Categories VALUES ('Fiction');
      INSERT INTO Categories VALUES ('Mystery');
      INSERT INTO Categories VALUES ('Fantasy');
      INSERT INTO Categories VALUES ('Romance');
    END
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.UserType','U') IS NULL
    BEGIN
      CREATE TABLE UserType (
        UserTypeID INT IDENTITY(1,1) PRIMARY KEY,
        UserTypeName VARCHAR(20) NOT NULL
      );
      INSERT INTO UserType VALUES ('Admin');
      INSERT INTO UserType VALUES ('User');
    END
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.UserMaster','U') IS NULL
    BEGIN
      CREATE TABLE UserMaster (
        UserID INT IDENTITY(1,1) PRIMARY KEY,
        FirstName VARCHAR(20) NOT NULL,
        LastName VARCHAR(20) NOT NULL,
        Username VARCHAR(20) NOT NULL,
        Password VARCHAR(40) NOT NULL,
        Gender VARCHAR(6) NOT NULL,
        UserTypeID INT NOT NULL
      );
    END
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.Book','U') IS NULL
    BEGIN
      CREATE TABLE Book (
        BookID INT IDENTITY(1,1) PRIMARY KEY,
        Title VARCHAR(100) NOT NULL,
        Author VARCHAR(100) NOT NULL,
        Category VARCHAR(20) NOT NULL,
        Price DECIMAL(10,2) NOT NULL,
        CoverFileName VARCHAR(100) NULL
      );
    END
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.Cart','U') IS NULL
      CREATE TABLE Cart (
        CartId VARCHAR(36) PRIMARY KEY,
        UserID INT NOT NULL,
        DateCreated DATETIME NOT NULL
      );
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.CartItems','U') IS NULL
      CREATE TABLE CartItems (
        CartItemId INT IDENTITY(1,1) PRIMARY KEY,
        CartId VARCHAR(36) NOT NULL,
        ProductId INT NOT NULL,
        Quantity INT NOT NULL
      );
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.CustomerOrders','U') IS NULL
      CREATE TABLE CustomerOrders (
        OrderId VARCHAR(20) PRIMARY KEY,
        UserID INT NOT NULL,
        DateCreated DATETIME NOT NULL,
        CartTotal DECIMAL(10,2) NOT NULL
      );
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.CustomerOrderDetails','U') IS NULL
      CREATE TABLE CustomerOrderDetails (
        OrderDetailsId INT IDENTITY(1,1) PRIMARY KEY,
        OrderId VARCHAR(20) NOT NULL,
        ProductId INT NOT NULL,
        Quantity INT NOT NULL,
        Price DECIMAL(10,2) NOT NULL
      );
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.Wishlist','U') IS NULL
      CREATE TABLE Wishlist (
        WishlistId VARCHAR(36) PRIMARY KEY,
        UserID INT NOT NULL,
        DateCreated DATETIME NOT NULL
      );
  `);

  await pool2.request().query(`
    IF OBJECT_ID('dbo.WishlistItems','U') IS NULL
      CREATE TABLE WishlistItems (
        WishlistItemId INT IDENTITY(1,1) PRIMARY KEY,
        WishlistId VARCHAR(36) NOT NULL,
        ProductId INT NOT NULL
      );
  `);

  console.log("Seeding admin user...");
  await pool2.request().query(`
    IF NOT EXISTS (SELECT 1 FROM UserMaster WHERE Username = 'adminuser')
      INSERT INTO UserMaster (FirstName, LastName, Username, Password, Gender, UserTypeID)
      VALUES ('Ankit', 'Sharma', 'adminuser', 'qwerty', 'Male', 1);
  `);

  console.log("Seeding sample books...");
  await pool2.request().query(`
    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'The Story of Ada Lovelace')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('The Story of Ada Lovelace', 'M. Carter', 'Biography', 249.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Wings of the Monsoon')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Wings of the Monsoon', 'R. Anand', 'Fiction', 199.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'The Hidden Cipher')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('The Hidden Cipher', 'L. Brooks', 'Mystery', 299.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Realm of Ember')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Realm of Ember', 'S. Vale', 'Fantasy', 349.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Letters to Verona')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Letters to Verona', 'N. Hart', 'Romance', 229.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Through Silicon Valleys')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Through Silicon Valleys', 'J. Rivers', 'Biography', 279.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'The Last Lantern')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('The Last Lantern', 'K. Moore', 'Fiction', 189.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Murder in Maple Street')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Murder in Maple Street', 'D. Cole', 'Mystery', 319.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Crown of Ashes')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Crown of Ashes', 'E. Frost', 'Fantasy', 359.00, 'Default_image.jpg');

    IF NOT EXISTS (SELECT 1 FROM Book WHERE Title = 'Summer at Blue Harbor')
      INSERT INTO Book (Title, Author, Category, Price, CoverFileName)
      VALUES ('Summer at Blue Harbor', 'A. Quinn', 'Romance', 209.00, 'Default_image.jpg');

    UPDATE Book
    SET CoverFileName = 'Default_image.jpg'
    WHERE CoverFileName IS NULL OR LTRIM(RTRIM(CoverFileName)) = '';
  `);

  const rows = await pool2.request().query("SELECT Username FROM UserMaster");
  console.log("Users in DB:", rows.recordset);

  const bookRows = await pool2
    .request()
    .query("SELECT COUNT(1) AS totalBooks FROM Book");
  console.log("Books in DB:", bookRows.recordset[0]);

  await pool2.close();
  console.log("\nDB bootstrap complete.");
  console.log("Update your .env with:");
  console.log("  DB_ENABLED=true");
  console.log("  DB_SERVER=localhost");
  console.log("  DB_PORT=1433");
  console.log("  DB_NAME=BookDB");
  console.log("  DB_USER=sa");
  console.log("  DB_PASSWORD=YourStrong!Pass123");
  console.log("  DB_ENCRYPT=false");
}

run().catch((err) => {
  console.error("Bootstrap failed:", err.message);
  process.exit(1);
});
