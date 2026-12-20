# Hanan Tech House — Complete MERN Store

Ye ek **full-stack, production-style ecommerce website** hai jo aap apne friend ke Saudi Arabia store ke liye VS Code se chala sakte ho.

- Frontend: React 18 + Vite + React Router + Framer Motion + Lucide icons + custom premium CSS
- Backend: Express + MongoDB/Mongoose + Zod validation + JWT admin auth + rate limiting + Helmet
- Features: animated hero, local brand video, product filtering/search/sort/pagination, product details, cart drawer, coupons, checkout with server-side price/stock verification, order tracking, contact/newsletter storage, protected admin dashboard
- Design: dark international brand look, glassmorphism, gradients, scroll progress, cursor glow, page transitions, hover/tap animations, responsive mobile layout
- Media: `public/media/hanan-motion.mp4` + poster already included. Product visuals CSS/Lucide graphics hain, is liye koi broken external image URLs nahi.

> **Important:** Ye demo store hai. Real payment gateway (Tap / HyperPay / Stripe) live selling se pehle connect karna zaroori hai. Abhi **Cash on delivery** aur **Bank transfer** available hain.

---

## 1. VS Code me project kaise kholein

1. Is folder ko VS Code me open karo: `hanan-store`
   - Ya terminal me: `cd hanan-store` phir `code .`
2. VS Code me terminal kholo: **Ctrl + `** (Windows/Linux) ya **Terminal → New Terminal**.
3. Node.js **18 ya us se upar** hona chahiye. Check karo:
   ```bash
   node -v
   npm -v
   ```

Aap ke paas npm already hai, lekin version 18+ confirm kar lena.

---

## 2. `.env` file

Main ne `.env` already bana diya hai. VS Code me `hanan-store/.env` open karke values check karo:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/hanan-store
JWT_SECRET=auto-generated-random-secret
ADMIN_EMAIL=owner@hanan.sa
ADMIN_PASSWORD=ChangeMe123!
VITE_API_URL=/api
```

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` se admin dashboard me login hoga.
- `JWT_SECRET` main ne random generate kar diya hai.
- **Live deploy se pehle** `ADMIN_PASSWORD` aur `JWT_SECRET` zaroor change karo.
- `.env` kabhi GitHub par commit mat karo — `.gitignore` me already ignore hai.

Agar aap `.env` dobara banana chahte ho:

```bash
cp .env.example .env
```

---

## 3. MongoDB setup

> **Chrome/Atlas click-by-click guide:** [MONGODB_SETUP.md](./MONGODB_SETUP.md) — signup se le kar `.env`, seed aur `/api/health` verify tak.

### Option A — MongoDB Atlas (recommended, easiest)

1. [MongoDB Atlas](https://www.mongodb.com/atlas) par free account banao.
2. Free cluster create karo.
3. **Database Access** me ek user banao (username + password yaad rakho).
4. **Network Access** me apna current IP allow karo (development ke liye `0.0.0.0/0` bhi chal jata hai, lekin production me restrict karo).
5. Cluster → **Connect** → **Drivers** → connection string copy karo.
6. `.env` me `MONGO_URI` replace karo, maslan:
   ```env
   MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/hanan-store?retryWrites=true&w=majority
   ```
   `<USERNAME>` aur `<PASSWORD>` apni actual values se replace karo, aur database name `hanan-store` rakho.

### Option B — Local MongoDB

Agar aap ne apne laptop me **MongoDB Community Server** install kiya hai aur service chal rahi hai, to default line kaafi hai:

```env
MONGO_URI=mongodb://127.0.0.1:27017/hanan-store
```

Agar MongoDB service start nahi hai to `npm run seed` aur `npm run dev` me `ECONNREFUSED 127.0.0.1:27017` aayega — is ka matlab sirf database chalana baqi hai.

---

## 4. Install, seed aur run

VS Code terminal me ye commands **顺序 se** chalao:

```bash
npm install
npm run seed
npm run dev
```

### Kya kya hota hai?

| Command | Kaam |
|---|---|
| `npm install` | Saari React, Vite, Express, MongoDB libraries install karta hai |
| `npm run seed` | 36 demo products + admin account MongoDB me daalta hai |
| `npm run dev` | Ek saath **Backend :5000** aur **Frontend :5173** chalata hai |

Seed script **upsert** karta hai, is liye dobara chalane par products update ho jate hain aur purane orders delete nahi hote.

Browser me kholo:

```text
http://localhost:5173
```

Admin dashboard:

```text
http://localhost:5173/admin
```

Default demo login (`.env` se):

```text
Email:    owner@hanan.sa
Password: ChangeMe123!
```

---

## 5. Test flow (5 minute me verify karo)

1. Home page par video, animations aur featured products dekho.
2. `Shop` me category, search, price range aur sort try karo.
3. Kisi product par click karo → quantity badhao → `Add to cart`.
4. Cart drawer me coupon lagao: `HANAN10` ya `WELCOME5`.
5. `Secure checkout` → form bharo → order place karo.
6. Order success page par order number aur status timeline milegi.
7. `/admin` par login karo → Products edit/create/delete, Orders status change, Messages/newsletter dekho.

---

## 6. Production build (same server par frontend + API)

```bash
npm run build
npm start
```

Phir kholo:

```text
http://localhost:5000
```

Is mode me Express hi `dist` folder se React app serve karta hai aur `/api` bhi usi port par hota hai.

Agar port change karna ho to `.env` me `PORT` badlo. Vite proxy apne aap usi `PORT` ko use karega. Agar backend kisi aur machine par ho to `.env` me `VITE_PROXY_TARGET=http://localhost:5000` uncomment karke apna target do.

---

## 7. Verification commands

```bash
npm run check     # server/shared JavaScript syntax check
npm run build     # frontend production build
npm run verify    # dono ek saath
```

Main ne project banate waqt `npm run verify` chalaya hai, lekin aap bhi apne laptop par final confirm ke liye chala lena.

---

## 8. Project structure

```text
hanan-store/
├── .env                      # local secrets (gitignored)
├── .env.example              # sample config
├── package.json              # all npm scripts + dependencies
├── vite.config.js            # Vite + /api proxy
├── index.html                # React entry + fonts
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── media/
│       ├── hanan-motion.mp4  # local brand video
│       └── hanan-poster.jpg
├── shared/
│   └── catalog.js            # categories, coupons, shipping, tones, icons
├── server/
│   ├── index.js              # Express app entry
│   ├── config/db.js          # MongoDB connection
│   ├── models/               # Product, Order, Admin, Inquiry schemas
│   ├── middleware/           # JWT auth, rate limits, error handler
│   ├── routes/               # auth, products, orders, inquiries, admin stats
│   ├── schemas.js            # Zod validation
│   └── utils/                # async handler + API helpers
├── scripts/
│   ├── seed.js               # demo catalog + admin seed
│   ├── check-syntax.mjs      # cross-platform syntax checker
│   └── generate-video.sh     # optional: regenerate local video (ffmpeg)
└── src/
    ├── main.jsx
    ├── App.jsx               # routing + providers
    ├── styles.css            # imports 4 CSS modules
    ├── styles/               # base, components, pages, responsive
    ├── lib/                  # API client + formatters
    ├── hooks/                # product/category/order data hooks
    ├── context/              # Cart + Toast state
    ├── components/           # Navbar, Footer, cards, cart, visual, etc.
    └── pages/                # Home, Shop, Product, Cart, Checkout, Admin...
```

---

## 9. Main API endpoints

| Method | Endpoint | Kaam |
|---|---|---|
| `GET` | `/api/health` | Server + DB status |
| `GET` | `/api/products` | Search, filter, sort, pagination |
| `GET` | `/api/products/categories` | Categories with counts |
| `GET` | `/api/products/:idOrSlug` | Single product |
| `POST` | `/api/products` | Admin: create product |
| `PUT` | `/api/products/:id` | Admin: update product |
| `DELETE` | `/api/products/:id` | Admin: delete product |
| `POST` | `/api/orders` | Checkout, prices/stock server-side verify |
| `GET` | `/api/orders/lookup/:orderNumber` | Public order tracking |
| `GET` | `/api/orders` | Admin: orders list |
| `PATCH` | `/api/orders/:id/status` | Admin: status update |
| `POST` | `/api/auth/login` | Admin JWT login |
| `GET` | `/api/auth/me` | Validate token |
| `GET` | `/api/admin/stats` | Dashboard stats |
| `POST` | `/api/inquiries` | Contact form / newsletter |
| `GET` | `/api/inquiries` | Admin: messages |

---

## 10. Customization kahan karein

| Cheez | File |
|---|---|
| Brand colors, spacing, typography | `src/styles/base.css` |
| Layout / cards / navbar / footer | `src/styles/components.css`, `src/styles/pages.css` |
| Categories, coupon codes, free-delivery limit | `shared/catalog.js` |
| Demo products, prices, specs, stock | `scripts/seed.js` |
| Store name / SEO text | `index.html`, `src/components/Logo.jsx`, `src/components/Footer.jsx` |
| Contact address/phone/email | `src/pages/Contact.jsx`, `src/components/Footer.jsx` |
| Brand video | `public/media/hanan-motion.mp4` (replace karo; poster bhi replace karo) |
| Video regenerate karna ho | `bash scripts/generate-video.sh` — sirf agar ffmpeg installed ho; file pehle se included hai |
| Real product photos | `ProductVisual` ko `<img>` se replace karo ya backend me `imageUrl` field add karo |

Demo testimonials, address aur phone placeholders hain — real store ki information se replace kar dena.

---

## 11. Common errors aur fix

| Error | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB chalao ya Atlas `MONGO_URI` sahi karo |
| `MongooseServerSelectionError` | Atlas IP allowlist / username / password check karo |
| `EADDRINUSE :5000` | `.env` me `PORT=5001` karo, phir `npm run dev` dobara chalao |
| Login fail | `npm run seed` dobara chalao; `.env` wali credentials use karo |
| Products empty | `npm run seed` chalao aur browser refresh karo |
| API 404 / Network error | `VITE_API_URL=/api` rakho; dev me `npm run dev` dono servers chalao |
| Admin 401 / session expired | Sign out karke dobara login karo |
| `npm install` issue | `node_modules` + `package-lock.json` delete karke `npm install` dobara chalao |
| Video na dikhe | `public/media/hanan-motion.mp4` موجود hai ya nahi check karo; browser muted autoplay allow karta hai |
| Vite host blocked | `.env` me `VITE_ALLOWED_HOSTS=.e2b.app` ya apna preview host add karo |
| Build error | `npm run verify` ka exact output mujhe bhej do |

---

## 12. Live deploy se pehle

- Strong `ADMIN_PASSWORD` aur naya `JWT_SECRET` set karo.
- `.env` server par environment variables ke through rakho, repo me nahi.
- HTTPS use karo.
- MongoDB Atlas network access restrict karo.
- Real payment gateway connect karo.
- Demo products/testimonials/contact info replace karo.
- `npm run build` + `npm start` (ya hosting platform ka Node build/start command) use karo.

---

## 13. Agar koi mistake aye

Aap ne bola tha ke mistakes set karwate rehna chahte ho — bilkul. VS Code terminal me jo bhi **exact error** aye, wo mujhe copy-paste kar dena; main usi hisaab se file patch kar dunga. 

Project ready hai. Bas `npm install` → `npm run seed` → `npm run dev` aur browser me `http://localhost:5173` kholna baqi hai.
