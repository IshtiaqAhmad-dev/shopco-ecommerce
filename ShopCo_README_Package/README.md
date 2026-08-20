# 🛒 ShopCo — Full-Stack E-Commerce Platform

A full-stack e-commerce web application with product catalog browsing, shopping cart, secure checkout, and order management — built with the MERN stack.

**🔗 Live Demo:** [shopco-ecommerce-two.vercel.app](https://shopco-ecommerce-two.vercel.app)

![Home Page](./screenshots/home.png)

---

## ✨ Features

- 🛍️ **Product Catalog** — browse products with category filters and search
- 🛒 **Shopping Cart** — add, update quantity, and remove items in real time
- 💳 **Checkout Flow** — smooth, multi-step checkout experience
- 📦 **Order Management** — track order status from placement to delivery
- 🔐 **User Authentication** — secure signup/login with protected routes
- 📱 **Responsive Design** — fully usable on mobile, tablet, and desktop
- ⚡ **REST API Backend** — clean, modular API built with Express

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Deployment | Vercel |

---

## 📸 Screenshots

### Home Page
![Home Page](./screenshots/home.png)

### New Arrivals
![New Arrivals](./screenshots/new-arrivals.png)

### Product Detail
![Product Detail](./screenshots/product-detail.png)

### Shopping Cart
![Cart](./screenshots/cart.png)

### Checkout
![Checkout](./screenshots/checkout.png)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local instance or MongoDB Atlas)

### Installation

```bash
# Clone the repository
git clone https://github.com/IshtiaqAhmad-dev/shopco-ecommerce.git
cd shopco-ecommerce

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### Environment Variables

Create a `.env` file in the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Run the App

```bash
# Start backend (from /server)
npm run dev

# Start frontend (from /client)
npm run dev
```

The app will be running at `http://localhost:5173` (frontend) and `http://localhost:5000` (backend API).

---

## 📁 Project Structure

```
shopco-ecommerce/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── context/
├── server/          # Express backend
│   ├── models/
│   ├── routes/
│   └── controllers/
├── screenshots/     # App screenshots (used in README)
└── README.md
```

---

## 🗺️ Roadmap

- [ ] Payment gateway integration (Stripe/JazzCash)
- [ ] Product reviews & ratings
- [ ] Admin analytics dashboard
- [ ] Wishlist feature

---

## 👤 Author

**Ishtiaq Ahmad**
- GitHub: [@IshtiaqAhmad-dev](https://github.com/IshtiaqAhmad-dev)
- Portfolio: [portfolio-website-tawny-nine-53.vercel.app](https://portfolio-website-tawny-nine-53.vercel.app)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
