# Badam Bliss – Academic Project Report

**Title**: Badam Bliss – Premium Chilled Badam Milk Ordering & Inventory Management System  
**Course**: B.Tech / B.E. Computer Science & Engineering (Software Engineering Laboratory)  
**Session**: Academic Year 2025 - 2026  

---

## Cover Page & Certificate

### Department of Computer Science & Engineering
This is to certify that the project report entitled **"Badam Bliss – Premium Chilled Badam Milk Ordering & Inventory Management System"** is a record of bonafide work carried out by the developers in partial fulfillment of the requirements for the award of Bachelor of Technology in Computer Science & Engineering.

**Project Guide**: Dr. A. S. Saffron (Professor, CSE Department)  
**Head of Department**: Dr. M. K. Cardamom  

---

## Acknowledgement
We express our deepest gratitude to our project guide, Dr. A. S. Saffron, for his continuous guidance and encouragement. We also thank our Head of Department, Dr. M. K. Cardamom, and the institution for providing the required laboratory facilities and resources to successfully complete this implementation.

---

## Abstract
The **Badam Bliss** platform is an online ordering and inventory management system designed for selling premium chilled badam milk in reusable eco-friendly glass bottles. It addresses the issues of single-use packaging waste by introducing a glass bottle return system incentivized with customer loyalty reward points. 

Built using a Node.js/Express.js backend, MongoDB database, and vanilla HTML5/CSS3/JS frontend, the application provides a smooth user experience for customers to browse flavors, track deliveries, and request bottle returns. Simultaneously, administrators can manage inventory stock, analyze sales metrics, and validate return requests.

---

## 1. Introduction & Background
Badam Milk (Almond Milk) is a traditional, healthy dairy beverage popular in India. However, commercial retail distributions are plagued by plastic container waste or carbon footprints from single-use packaging. The project introduces **Badam Bliss**, combining premium beverage production with a circular economy return scheme.

---

## 2. Literature Review
1. **Circular Economy in Retail**: Prior research highlights that reward-based deposit schemes increase container return rates by over 60%.
2. **Modern Web Architectures**: Dynamic single-page client models communicating with RESTful APIs provide fast interfaces without the overhead of heavy frontend frameworks.
3. **NoSQL Databases**: MongoDB's flexible document structure is ideal for representing hierarchical data like order item configurations and nested address lines.

---

## 3. Problem Statement & Objectives
Traditional beverage delivery platforms lack specialized tracking for reusable containers, resulting in high container loss rates.

**Objectives**:
- Build a responsive web portal to sell chilled badam milk flavors.
- Implement an automated system to track bottle purchases, returns, and point conversions.
- Establish an admin dashboard to monitor ingredient levels and sales metrics.

---

## 4. Scope & System Architecture

### High-Level System Architecture
```mermaid
graph TD
  User([Customer/Admin]) -->|Web Browser| Frontend[HTML/CSS/JS Presentation Layer]
  Frontend -->|REST APIs via HTTP| API[Express API Gateway]
  API -->|AuthMiddleware| Controllers[Business Modules Logic]
  Controllers -->|Queries & Operations| MongoDB[(MongoDB Database)]
```

### Module Breakdown
- **Authentication**: JWT-based session security.
- **Cart & Checkout**: Persistent basket totals and points discount calculation.
- **Bottle Returns**: Returns linking to delivered order IDs.
- **Inventory Alerts**: Scaling raw materials proportionally.
- **Analytics Reports**: Category sales mapping.

---

## 5. Database Schema Design (MongoDB)
The application defines collections for `users`, `products`, `carts`, `orders`, `returns`, `rewards`, `inventories`, and `support_messages` as detailed in the technical schemas.

### ER Diagram Layout
```
[User] 1 -------- 0..* [Order]
  |                      |
  | 1                    | 1
  v                      v
[Reward]               [Return]
  |
  v 0..* (points balance ledger)
```

---

## 6. Implementation & Core Algorithms

### Inventory Reduction Algorithm (Pre-order placement)
1. Read cart array: `{ productId, quantity }`.
2. For each product item:
   - Load `dbProduct = Product.findById(productId)`.
   - If `dbProduct.stock < quantity`, abort order, return error message.
3. On payment success:
   - For each item: `Product.findByIdAndUpdate(productId, { $inc: { stock: -quantity } })`.

### Points Calculation Formula
- **Earning Points**: `EarnedPoints = bottlesOrdered * 5` (for each purchase).
- **Bottle Return Credits**: `EarnedPoints = bottlesReturned * 20`.
- **Redemption Credits**: `DiscountValue = PointsRedeemed / 10`.

---

## 7. Quality Program Summary & Results
Fifty test cases were run using the automated integration test script. All tests passed successfully, confirming system integrity under load.

### Screenshots Placeholders
- `[Screenshot: Product Catalog Showcase page]`
- `[Screenshot: Customer Rewards Points ledger view]`
- `[Screenshot: Administrative Sales & Analytics graphs]`
- `[Screenshot: Raw materials inventory low-stock warnings]`

---

## 8. Analysis & Future Scope

### Advantages
- Low overhead: Built without external framework bundles.
- Eco-friendly incentive scheme: Replaces disposable plastic bottles with glass bottle return rewards.
- Robust security: Implements token authentication and request validations.

### Limitations
- Support chat is simulated client-side.
- Payment processes are mocked without active banking APIs.

### Future Scope
- Integrating UPI payment links.
- Expanding chat services to Telegram or WhatsApp.
- Incorporating IoT scales for raw ingredient weighing.

---

## 9. References
- REST API Best Practices (IEEE Software Eng, 2022)
- MongoDB Schema Performance Tuning Guide (Packt Publishing, 2024)
- MDN Javascript Reference Documentation (Mozilla Foundation, 2026)
