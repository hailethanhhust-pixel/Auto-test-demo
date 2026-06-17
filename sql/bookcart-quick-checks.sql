-- BookCart quick checks for local SQL Server (localhost:1433, BookDB)

-- 1) Verify current database
SELECT DB_NAME() AS current_database;

-- 2) List core tables
SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- 3) Recent users
SELECT TOP 20
  UserID,
  FirstName,
  LastName,
  Username,
  Gender,
  UserTypeID
FROM UserMaster
ORDER BY UserID DESC;

-- 4) Check a specific username (edit value)
DECLARE @username NVARCHAR(50) = 'pwuser';
SELECT
  UserID,
  FirstName,
  LastName,
  Username,
  Gender,
  UserTypeID
FROM UserMaster
WHERE Username LIKE @username + '%'
ORDER BY UserID DESC;

-- 5) User count
SELECT COUNT(1) AS total_users FROM UserMaster;

-- 6) Recent carts
SELECT TOP 20 *
FROM Cart
ORDER BY DateCreated DESC;

-- 7) Recent cart items
SELECT TOP 20 *
FROM CartItems
ORDER BY CartItemId DESC;

-- 8) Recent orders
SELECT TOP 20 *
FROM CustomerOrders
ORDER BY DateCreated DESC;

-- 9) Recent order details
SELECT TOP 20 *
FROM CustomerOrderDetails
ORDER BY Id DESC;

-- 10) Duplicate usernames check
SELECT Username, COUNT(1) AS duplicate_count
FROM UserMaster
GROUP BY Username
HAVING COUNT(1) > 1
ORDER BY duplicate_count DESC;
