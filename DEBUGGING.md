# Badam Bliss – Code Audit & Debugging Report

This report catalogs potential engineering issues across frontend and backend layers discovered during our code audit, along with their causes, solutions, and corrected code segments.

---

## 1. HTML Forms Accessibility Mappings

* **Problem**: Text inputs on forms do not explicitly bind label tags, preventing screen readers from linking labels to input boxes.
* **Cause**: Lack of `for` attribute matching the input `id`.
* **Solution**: Bind label tags explicitly using `for="<input-id>"` attributes.
* **Corrected Code**:
  ```html
  <!-- Before -->
  <label class="form-label">Full Name</label>
  <input type="text" id="reg-name" class="form-input">

  <!-- After -->
  <label class="form-label" for="reg-name">Full Name</label>
  <input type="text" id="reg-name" class="form-input" required>
  ```

---

## 2. CSS Sidebar Scroll Leak on Viewports

* **Problem**: When rendering the admin sidebar panel on small screen viewports (max-width: 768px), sidebar navigation elements wrap awkwardly or fall off screen, breaking the user interface.
* **Cause**: Sidebar container width was hardcoded to a fixed pixel sizing (`280px`).
* **Solution**: Override sidebar grids to a single-column layout, setting navigation elements to flex row structures with `overflow-x: auto`.
* **Corrected Code** (in `responsive.css`):
  ```css
  @media (max-width: 768px) {
    .dashboard-layout {
      grid-template-columns: 1fr;
    }
    .sidebar-menu {
      flex-direction: row;
      overflow-x: auto;
      padding-bottom: 0.5rem;
    }
    .sidebar-link {
      white-space: nowrap;
      padding: 0.8rem 1.2rem;
    }
  }
  ```

---

## 3. JavaScript localStorage Null Parsing Exception

* **Problem**: Client browser crashes on index page loading when checking if a user is authenticated, throwing `TypeError: Cannot read properties of null`.
* **Cause**: Attempting to read fields on a null object when `localStorage.getItem('user')` is empty.
* **Solution**: Add safe default initialization fallback inside state loaders.
* **Corrected Code** (in `main.js`):
  ```javascript
  // Before
  const user = JSON.parse(localStorage.getItem('user'));
  // Throws error if key is empty

  // After
  const state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || '',
    cart: JSON.parse(localStorage.getItem('cart')) || []
  };
  ```

---

## 4. API Throws 500 Internals on Invalid ObjectId Formats

* **Problem**: Throws a `500 Internal Server Error` instead of a clean `404 Not Found` when a client requests product detail pages with invalid MongoDB ObjectId suffixes in the URL (e.g. `product.html?id=123`).
* **Cause**: Mongoose throws a validation casting error when trying to search collections using invalid ObjectId formats.
* **Solution**: Check the integrity of the format before invoking mongoose search queries.
* **Corrected Code** (in `productController.js`):
  ```javascript
  const mongoose = require('mongoose');

  const getProductById = async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Invalid Product Identifier format' });
      }
      const product = await Product.findById(req.params.id);
      if (product) {
        res.json({ success: true, product });
      } else {
        res.status(404).json({ success: false, message: 'Product not found' });
      }
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  };
  ```

---

## 5. Database Connection Failures Crash Node Instances

* **Problem**: If the local database is not started, or Atlas network requests time out, the Node application crashes completely.
* **Cause**: Mongoose database connection functions did not catch exceptions cleanly, crashing the server process.
* **Solution**: Implement async try-catch blocks and handle process exits gracefully.
* **Corrected Code** (in `database.js`):
  ```javascript
  const connectDB = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.error(`Database Connection Error: ${error.message}`);
      process.exit(1); // exit cleanly
    }
  };
  ```

---

## 6. Performance Lag During Catalog Rendering

* **Problem**: Catalog page experiences delays when rendering product images in rapid succession.
* **Cause**: Synchronous image loading blocks render cycles.
* **Solution**: Leverage lazy loading of image elements (`loading="lazy"`).
* **Corrected Code**:
  ```javascript
  // Inside product rendering templates
  container.innerHTML = res.products.map(product => {
    return `
      <div class="product-card">
        <div class="product-card-img">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>
      </div>
    `;
  }).join('');
  ```

---

## 7. Security: Insecure CORS Wildcards

* **Problem**: Node backend server allows requests from any domain, creating security risks.
* **Cause**: `cors()` middleware was mounted without arguments, defaulting to allow all origins (`*`).
* **Solution**: Configure CORS with white-listed origins.
* **Corrected Code** (in `server.js`):
  ```javascript
  const whitelist = ['http://localhost:5000', 'https://badam-bliss.github.io'];
  const corsOptions = {
    origin: function (origin, callback) {
      if (!origin || whitelist.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    }
  };
  app.use(cors(corsOptions));
  ```
