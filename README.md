# Badam Bliss – Premium Chilled Badam Milk Ordering & Inventory Management System

Badam Bliss is a premium e-commerce platform and inventory system for chilled badam milk served in eco-friendly glass bottles, featuring a rewards program for glass bottle returns.

---

## 1. Installation Guide (Local Setup)

### Prerequisites
- **Node.js**: Installed (version 18.x or above)
- **MongoDB**: Installed locally (or a MongoDB Atlas connection URI)

### Installation Steps
1. Navigate to the project directory:
   ```bash
   cd Badam-Bliss
   ```
2. Navigate to the backend folder and install server dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Setup environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and set your `MONGODB_URI` and `JWT_SECRET`.
4. Seed the database with default products and test accounts:
   ```bash
   npm run seed
   ```
5. Launch the Node development server:
   ```bash
   npm run dev
   ```
6. Open your web browser and navigate to `http://localhost:5000/` to explore the application!

---

## 2. User Manual (Customer Operations)

### Registering and Logging In
- Access `register.html` to create a new profile.
- Log in on `login.html` using the default credentials: `customer@badambliss.com` / `customer123`.

### Browsing & Placing Orders
1. Open the **Catalog** tab. Search for favorite flavors or check the "Sugar Free Only" toggle.
2. Click **View Details** to read ingredients. Click **Add to Cart**.
3. Go to the **Cart** page. Review items and choose to redeem points if you have them.
4. Click **Proceed to Checkout**. Fill in your address details, choose payment options, and click **Place Order**.

### Returning Bottles & Rewards
- Once your order status is marked as "Delivered", open the **Bottle Returns** menu on your dashboard.
- Select your order, specify the number of bottles to return, and click **Submit Request**.
- Once verified by an administrator, the reward points will be credited to your account (each bottle returned rewards you with 20 points).

---

## 3. Admin Manual (System Management)

### Logging In
Log in on `login.html` using the administrator credentials: `admin@badambliss.com` / `admin123`.

### Catalog & Inventory Control
- Access the **Product Catalog** tab to launch new badam milk flavors.
- Access the **Stock & Ingredients** tab to monitor ingredient alerts. Click **Refill Stock (+50)** to replenish raw material balances.

### Managing Orders & Returns
- Go to the **Order Tracking** tab to transition order delivery checkpoints (Pending -> Processing -> Out for Delivery -> Delivered).
- Navigate to the **Coupons & Returns** tab to verify pending empty bottle returns. Click **Approve** to award points to user profiles.

---

## 4. Deployment Guide

### MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Database User and save their password securely.
3. Whitelist access from any network connection IP (`0.0.0.0/0`).
4. Copy the connection connection string and set it in your Render environment variables.

### Backend Hosting on Render
1. Create a web service on Render linking your project GitHub Repository.
2. Set Environment Variables:
   - `MONGODB_URI`: Set to your MongoDB Atlas connection string.
   - `JWT_SECRET`: Set to a strong secret key.
   - `PORT`: `5000`
3. Configure settings:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && node server.js`

### Frontend Hosting on GitHub Pages
Because we serve our frontend static assets directly from the backend server port (defined in `server.js`: `app.use(express.static(path.join(__dirname, '../frontend')));`), you do not need separate hosting for the frontend! Hosting the backend Render service automatically serves the frontend at the root Render URL.

---

## 5. Maintenance Guidelines

### Version Control Strategy
- Implement Git branch rules: `main` serves as production, while new features are developed on descriptive branches (e.g., `feature/bottle-returns`). Merge into `main` only after all integration tests pass.

### Backup Strategy
- Configure daily automated MongoDB dump archives using `mongodump` tasks.

### Risk Analysis
- **Low Stock Risk**: Mitigated by admin reorder alerts when stocks fall below 15.
- **Unverified Returns Risk**: Mitigated by requiring manual admin approval for bottle returns.
