# Badam Bliss – Quality Assurance & Testing Report

This document outlines the testing methodology and contains a complete matrix of 50 test cases covering customer and administrator modules.

---

## 1. Testing Methodologies

### Smoke Testing
Verifies that the critical build paths work. This includes:
- Connecting to MongoDB.
- Launching the Node server.
- Verifying client navigation loads.

### Unit Testing
Checks individual functions and schemas:
- Password encryption pre-save hooks on the User schema.
- Password matching method.
- Cart subtotal mathematics inside `cart.js`.
- Discount rates calculations.

### Integration Testing
Validates interaction between API routes, controllers, and MongoDB collections, verified by running our `backend/tests/integration.js` script.

### System Testing
Validates end-to-end user workflows:
- Placing a cash-on-delivery order -> Checking inventory deduction -> Requesting a bottle return -> Crediting reward points.

### Performance Testing
Monitors collection read operations and response lag. Database indexing has been added to user emails and product names to guarantee <100ms response times.

### Security Testing
Verifies route safety:
- Token-less requests to protected endpoints receive `401 Unauthorized`.
- Non-admin JWT tokens accessing `/api/admin` receive `403 Access Denied`.
- Prevents database injections through Mongoose schema validation.

### User Acceptance Testing (UAT)
Verifies responsive viewports (flex/grids alignments) and accessibility compliance (form label mappings).

---

## 2. Test Cases Matrix (50 Cases)

| Test ID | Module | Description | Input | Expected Output | Actual Output | Status | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Auth | Register customer with valid details | Name, Email, Password | JWT token generated, User account created | JWT token returned | Pass | High |
| **TC-02** | Auth | Register customer with duplicate email | Existing Email | `400: User already exists` | As expected | Pass | High |
| **TC-03** | Auth | Register customer with blank password | Name, Email, Empty Pass | validation failure message | Form validation error | Pass | High |
| **TC-04** | Auth | Login customer with correct details | Email, Password | `200` Success with JWT token | As expected | Pass | High |
| **TC-05** | Auth | Login customer with incorrect password | Email, Wrong Pass | `401: Invalid email or password` | As expected | Pass | High |
| **TC-06** | Auth | Login customer with non-existent email | Fake Email, Password | `401: Invalid email or password` | As expected | Pass | High |
| **TC-07** | Profile | Fetch current logged user profile details | Valid JWT token | Returns user object (excl. password) | As expected | Pass | Medium |
| **TC-08** | Profile | Update customer name profile details | JWT token, New Name | Returns updated user object | As expected | Pass | Medium |
| **TC-09** | Profile | Change customer password details | JWT, New Password | Encrypted password stored in database | As expected | Pass | High |
| **TC-10** | Profile | Add delivery address to user account | Street, City, State, Zip | Address stored in array, defaults set | As expected | Pass | High |
| **TC-11** | Profile | Update notification settings | OrderStatus: false | Settings saved and retrieved | As expected | Pass | Low |
| **TC-12** | Catalog | List all active product flavors | GET `/api/products` | Return list of all products | As expected | Pass | High |
| **TC-13** | Catalog | Search products by query keyword | Search term: "Saffron" | Returns matching products only | As expected | Pass | High |
| **TC-14** | Catalog | Filter products by category | Category: "Sugar Free" | Returns stevia products only | As expected | Pass | Medium |
| **TC-15** | Catalog | Get detailed specifications by ID | Valid Product ID | Returns single product detail object | As expected | Pass | High |
| **TC-16** | Catalog | Get product with invalid ID parameter | Invalid ID | `500` or `404` error payload | As expected | Pass | Low |
| **TC-17** | Favorites| Toggle favorite item additions | Product ID | Product added to user favorites array | As expected | Pass | Medium |
| **TC-18** | Favorites| Toggle favorite item removal | Product ID (already saved) | Product removed from favorites | As expected | Pass | Medium |
| **TC-19** | Favorites| Fetch customer favorites list | Valid JWT | Returns populated favorite items | As expected | Pass | Medium |
| **TC-20** | Cart | Save local shopping cart items | Cart items array | Saved in LocalStorage successfully | As expected | Pass | High |
| **TC-21** | Cart | Sync cart to Mongoose collection | POST `/api/cart` | Cart synchronized to database | As expected | Pass | High |
| **TC-22** | Cart | Fetch cart items from collection | GET `/api/cart` | Returns populated cart array | As expected | Pass | High |
| **TC-23** | Cart | Empty basket checkout attempts | Empty Cart Array | Blocked by frontend and API | As expected | Pass | High |
| **TC-24** | Checkout| Apply points discount to checkout total | Points: 100 | Deducts ₹10 from estimated total | As expected | Pass | High |
| **TC-25** | Checkout| Apply points exceeding balance limit | Points: 1000 (having 100) | Blocked, throws error | As expected | Pass | High |
| **TC-26** | Checkout| Submit cash on delivery order | COD selected | Order created, cart cleared | As expected | Pass | High |
| **TC-27** | Checkout| Redirect checkout to card gateway | Card method selected | Routed to `payment.html` with totals | As expected | Pass | High |
| **TC-28** | Checkout| Deduct stock levels after order | Purchased: 5 items | Stock decreased by 5 in collection | As expected | Pass | High |
| **TC-29** | Checkout| Block order exceeding stock limit | Purchase: 100 (Stock: 10) | Order rejected, stock insufficient | As expected | Pass | High |
| **TC-30** | Payment | Submit mock payment card processing | 16 digits, expiry, CVV | Simulates check, redirects to success | As expected | Pass | High |
| **TC-31** | Payment | Submit invalid card format fields | Expiry format MM/Y | Blocked by HTML pattern validator | As expected | Pass | Medium |
| **TC-32** | Track | Track active order timeline updates | Valid Order ID | Returns checkpoints and transit texts | As expected | Pass | Medium |
| **TC-33** | History | Retrieve historical customer order records | Valid JWT | Lists past orders sorted by date | As expected | Pass | Medium |
| **TC-34** | Returns | Request glass bottle return request | Order ID, qty: 2 | Status logged as Pending in ledger | As expected | Pass | High |
| **TC-35** | Returns | Request return exceeding ordered quantity| Ordered: 2, Return: 5 | Blocked with return validation error | As expected | Pass | High |
| **TC-36** | Returns | Request return for undelivered orders | Status: Pending | Rejected, return is only for delivered | As expected | Pass | Medium |
| **TC-37** | Rewards | Fetch points statement logs ledger | Valid JWT | Lists rewards ledger history | As expected | Pass | Medium |
| **TC-38** | Rewards | Convert points into discount voucher | Points: 200 | Credits voucher, points balance drops | As expected | Pass | High |
| **TC-39** | Support | Send customer support message | Message string | Saved, triggers automated bot response | As expected | Pass | Medium |
| **TC-40** | Support | Retrieve support chat session logs | Valid JWT | Returns chat statements history | As expected | Pass | Medium |
| **TC-41** | Admin | Admin analytics metrics loading | Admin role JWT | Returns sales stats, pending counts | As expected | Pass | High |
| **TC-42** | Admin | Unauthorized analytics retrieval | Customer JWT | `403: Admin authorization required` | As expected | Pass | High |
| **TC-43** | Admin | Launch new badam milk product flavor | New flavor data | Product created, inventory seeded | As expected | Pass | High |
| **TC-44** | Admin | Modify product stock level | Valid ID, new stock | Stock level updated in DB | As expected | Pass | High |
| **TC-45** | Admin | Deactivate product flavor (soft-delete) | Valid ID | Active flag set to false | As expected | Pass | Medium |
| **TC-46** | Admin | Retrieve all client order history | Admin JWT | Returns list of all orders | As expected | Pass | Medium |
| **TC-47** | Admin | Update order status checkpoints | Order ID, "Delivered" | Status updated, payment paid | As expected | Pass | High |
| **TC-48** | Admin | Approve pending bottle return requests | Return ID, "Approved" | Points added to customer profile | As expected | Pass | High |
| **TC-49** | Admin | Retrieve ingredient inventory stock levels| Admin JWT | Returns all inventory records | As expected | Pass | High |
| **TC-50** | Admin | Replenish inventory raw ingredients levels| Inventory ID | Stock replenished, materials scaled | As expected | Pass | High |
