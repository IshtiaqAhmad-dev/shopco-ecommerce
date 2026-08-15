# Backend wiring — 2 small edits to your existing files

These are the only changes needed to your **existing** backend files.
Everything else in this phase (`adminController.js`, `adminRoutes.js`) is new.

## 1. server.js — mount the new admin routes

Add these two lines alongside your other route imports/mounts:

```js
const adminRoutes = require('./routes/adminRoutes');
// ...
app.use('/api/admin', adminRoutes);
```

## 2. models/User.js — add the `isBlocked` field

Your User schema (per Section 5.2 of the docs) needs one additional field to
support the block/unblock feature in User Management:

```js
isBlocked: {
  type: Boolean,
  default: false,
},
```

Add it alongside your existing `role`, `phone`, `addresses` fields. No other
changes to the User model are required.

## 3. (Reference only) Product/Category/Order controllers

Phase 7 assumes these already exist and behave as documented in Section 7,
with your actual response shape:

- `GET /api/products` / `GET /api/orders` return
  `{ success, data: [...], pagination: { total, page, pages } }` and accept
  `page`, `limit`, `search`/`status`, `sort` query params. The admin
  frontend's `adminApi.js` normalizes this nested `pagination` object for
  you — no other admin file needs to know about the shape.
- Product create/update (`POST`/`PUT /api/products`) accept plain JSON
  (no file upload, since Multer + Cloudinary isn't set up yet). The admin
  Product form sends an `images` array shaped as `[{ url: '<pasted URL>' }]`
  — adjust the field name in `ProductForm.jsx` / `adminController` calls if
  your `Product` schema stores images differently (e.g. as plain strings
  instead of `{ url, publicId }` objects).
- `PUT /api/orders/:id/status` — body: `{ orderStatus }`.

If any of these differ from what's above, let me know the actual
request/response shape and I'll adjust just the relevant file.
