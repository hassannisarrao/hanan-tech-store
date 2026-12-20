# MongoDB Atlas → Hanan Backend Connect

> **Note:** Maine `server/` ki koi existing file edit nahi ki aur yahan koi backend command nahi chalayi. Backend code pehle se complete hai (`hanan-store/server/config/db.js:1` `MONGO_URI` parhta hai, `hanan-store/server/index.js:1` usay connect karta hai). Aapko sirf Chrome me Atlas setup karna hai aur VS Code me `.env` ki **ek line** badalni hai. Jo bhi coding chahiye wo neeche copy-paste ke liye likhi hai.

---

## 0. Pehle 3 alag logins samjho

| Login | Kahan | Kaam |
|---|---|---|
| **Atlas account** | Chrome: `https://cloud.mongodb.com` | Cluster banana / manage karna |
| **Database user** | Atlas → Database Access / Security Quickstart | `MONGO_URI` me jane wala username + password |
| **Website admin** | `.env` ke `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `http://localhost:5173/admin` par login |

Atlas account user aur database user alag hote hain; database user hi application ko connect karta hai. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [2](https://www.mongodb.com/docs/atlas/driver-connection/)

---

## 1. Chrome me MongoDB Atlas login / signup

1. Chrome kholo aur jao: `https://www.mongodb.com/cloud/atlas/register` (ya existing account ho to `https://cloud.mongodb.com`). [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
2. **Google account** se sign up karna sabse aasan hai; email se bhi kar sakte ho. Email verification complete karo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
3. Agar prompt aye to Organization name do, maslan `Hanan`, aur Project name `Hanan Store`. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
4. Free tier **M0** use karo; is me 512 MB storage milta hai aur signup ke liye credit card nahi mangta. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)

---

## 2. Free cluster banao

1. Atlas dashboard me **Build a Database** / **Clusters → Build a Cluster** dabao. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
2. **Free / M0 Shared** select karo. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
3. Cloud provider (AWS / Google Cloud / Azure) aur **apne qareeb ka region** choose karo, maslan Bahrain, Frankfurt ya Singapore. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
4. Cluster name `Cluster0` ya `hanan-cluster` rakho, phir **Create Deployment / Create Cluster** dabao. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
5. 1–3 minute wait karo jab tak cluster **Active** na ho jaye. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)

---

## 3. Database user banao (ye `MONGO_URI` wala login hai)

1. **Security Quickstart** me `Username and Password` authentication choose karo. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
2. Username rakho: `hanan-admin`.
3. **Autogenerate Secure Password** dabao aur password **foran copy kar ke notepad / password manager me save karo** — Atlas ye password dobara nahi dikhata. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases)
4. **Create User / Create Database User** dabao. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
5. Yaad rakho: ye woh user nahi hai jis se aap Chrome me Atlas me login hue ho; ye application/database user hai. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [2](https://www.mongodb.com/docs/atlas/driver-connection/)

> Agar Security Quickstart nahi dikha to left sidebar me **Security → Database Access → Add New Database User** se bhi bana sakte ho. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)

---

## 4. Network Access / IP allowlist

Atlas default tor par bahar se ane wali connections block karta hai, is liye apna IP allow karna zaroori hai. [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases)

1. **Security Quickstart** ya left sidebar **Security → Network Access** kholo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [5](https://docs.atlas.mongodb.com/tutorial/whitelist-connection-ip-address)
2. **Add My Current IP Address / Add Your Current IP Address** dabao, phir confirm karo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
3. Agar hostel/university WiFi ya mobile hotspot se IP baar baar badalta hai to **sirf development ke liye** `0.0.0.0/0` / `Allow access from anywhere` add kar sakte ho. Production me ye kabhi mat rakho. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases)
4. Entry ka status **Active** hone ka wait karo. Ghar/office ka public IP badal sakta hai; agar kal connection fail ho to current IP dobara add karo. [5](https://docs.atlas.mongodb.com/tutorial/whitelist-connection-ip-address)

---

## 5. Connection string copy karo

1. **Clusters → apna cluster → Connect** dabao. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
2. **Drivers / Connect your application** choose karo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [2](https://www.mongodb.com/docs/atlas/driver-connection/)
3. Driver = **Node.js**, version = latest, phir connection string copy karo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)
4. Copy ki hui string is tarah dikhti hai: [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [2](https://www.mongodb.com/docs/atlas/driver-connection/)

```text
mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. `<db_username>` ki jagah `hanan-admin` aur `<db_password>` ki jagah **Step 3 wala saved password** likho. [2](https://www.mongodb.com/docs/atlas/driver-connection/)
6. `/?` se **pehle** database name `hanan-store` add karo, warna default `test` database use ho jayega. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)

Final example:

```text
mongodb+srv://hanan-admin:PASSWORD@cluster0.xxxxx.mongodb.net/hanan-store?retryWrites=true&w=majority
```

7. Agar password me `@`, `#`, `%`, `/` jaisa special character hai to usay URL-encode karo. Maslan `P@ssw0rd` → `P%40ssw0rd`. [2](https://www.mongodb.com/docs/atlas/driver-connection/)
8. Agar `querySrv ECONNREFUSED` ya DNS SRV error aye to Connect modal me **SRV Connection String** toggle OFF karke `mongodb://` wala standard string copy karo. [2](https://www.mongodb.com/docs/atlas/driver-connection/)

---

## 6. VS Code me `.env` edit karo

`hanan-store/.env` kholo. **Line 3** (`MONGO_URI`) ko apni final Atlas string se replace karo:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://hanan-admin:PASSWORD@cluster0.xxxxx.mongodb.net/hanan-store?retryWrites=true&w=majority
JWT_SECRET=apna-random-secret
ADMIN_EMAIL=owner@hanan.sa
ADMIN_PASSWORD=ChangeMe123!
VITE_API_URL=/api
```

Rules:

- `=` ke dono taraf space nahi, quotes nahi, `<` `>` nahi, line break nahi.
- `PASSWORD` ki jagah actual password, aur `cluster0.xxxxx` ki jagah apna real cluster host.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` **website admin** ke liye hain, MongoDB database user ke liye nahi. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial)
- `VITE_API_URL=/api` aur `CLIENT_URL=http://localhost:5173` same rehne do; Vite proxy pehle se configured hai.
- Connection string kabhi code file me hardcode mat karo, hamesha `.env` me rakho; `.env` gitignore me hai. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases)

> Agar `.env` me abhi `mongodb://127.0.0.1:27017/hanan-store` hai to backend local `mongod` dhundhega aur aapke laptop par MongoDB na hone se connect fail hoga. Isi line ko `mongodb+srv://...` se replace karna hai.

---

## 7. Terminal me commands (aap khud chalayein)

Agar `npm run dev` pehle se chal raha hai to terminal me **`Ctrl+C`** dabao, phir:

```bash
node scripts/check-db.mjs
npm run seed
npm run dev
```

`node scripts/check-db.mjs` ka matlab: sirf connection test, koi data delete nahi karta.

Seed ka expected output:

```text
MongoDB connected: ...
Seed complete: 36 catalog items synced, 36 total products in MongoDB.
Admin login: owner@hanan.sa
```

> Aapne `npm run seed` pehle chala liya tha, lekin agar us waqt Atlas URI nahi tha to wo local DB par fail hua hoga. `.env` badalne ke baad **seed dobara chalana zaroori hai**.

---

## 8. Backend connect verify karo

### Browser se (sabse aasan)

Kholo:

```text
http://localhost:5000/api/health
```

Expected:

```json
{"ok":true,"service":"Hanan API","database":"connected","time":"..."}
```

Agar `database: "connected"` aya to backend MongoDB se jud gaya.

### Windows PowerShell se

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

### Frontend se

- `http://localhost:5173` → products / categories load honi chahiye.
- `http://localhost:5173/shop` → 36 products dikhen.
- `http://localhost:5173/admin` → `.env` wali `ADMIN_EMAIL` / `ADMIN_PASSWORD` se login.

Frontend is liye pehle se dikhta hai kyunki Vite sirf React UI serve karta hai; backend tabhi connected mana jayega jab `/api/health` aur `/api/products` 200 dein.

---

## 9. Optional code: `scripts/check-db.mjs`

Maine ye file `hanan-store/scripts/check-db.mjs:1` bana di hai. Agar aap khud se banana / copy-paste karna chahte ho to ye code use karo:

```js
import 'dotenv/config';
import mongoose from 'mongoose';

const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('MONGO_URI missing in .env');
  process.exit(1);
}

if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
  console.error('MONGO_URI must start with mongodb:// or mongodb+srv://');
  process.exit(1);
}

if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
  console.warn('Warning: MONGO_URI still points to local MongoDB. Use your Atlas mongodb+srv:// string.');
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const database = mongoose.connection.db;
  const collections = await database.listCollections().toArray();
  const productCount = await database.collection('products').countDocuments();
  const adminCount = await database.collection('admins').countDocuments();

  console.log('MongoDB connected');
  console.log('Host:', mongoose.connection.host);
  console.log('Database:', database.databaseName);
  console.log('Collections:', collections.map((item) => item.name).join(', ') || '(none yet)');
  console.log('Products:', productCount);
  console.log('Admin users:', adminCount);
  if (productCount === 0) console.log('Run: npm run seed');
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
```

Agar `npm run db:check` chalana chahte ho to `hanan-store/package.json:1` ki `"scripts"` object me ye line **aap khud** add kar sakte ho:

```json
"db:check": "node scripts/check-db.mjs"
```

Maine `package.json` nahi badla, is liye direct command `node scripts/check-db.mjs` hi use karo.

---

## 10. Troubleshooting

| Error / situation | Fix |
|---|---|
| `MongoServerSelectionError` / timeout | Network Access me apna **current IP** dobara add karo; public IP badal sakta hai. Cluster Active hai ya nahi check karo. [5](https://docs.atlas.mongodb.com/tutorial/whitelist-connection-ip-address) [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) |
| `Authentication failed` / `bad auth` | **Database Access** wala `hanan-admin` username/password check karo, Chrome Atlas login wala password nahi. Special characters encode karo. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) [2](https://www.mongodb.com/docs/atlas/driver-connection/) |
| `querySrv ECONNREFUSED` / `DNSHostNotFound` | Connect modal me SRV toggle OFF karke `mongodb://` standard string use karo. [2](https://www.mongodb.com/docs/atlas/driver-connection/) |
| `ECONNREFUSED 127.0.0.1:27017` | `.env` abhi local URI par hai; `mongodb+srv://...` Atlas string lagao. |
| `EADDRINUSE :5000` | `.env` me `PORT=5001` karo, `VITE_PROXY_TARGET=http://localhost:5001` uncomment karo, `npm run dev` restart karo. |
| Seed me `36` na aye | `npm run seed` dobara chalao; pehle `node scripts/check-db.mjs` se connection confirm karo. |
| Frontend dikhta hai par products empty | `http://localhost:5000/api/health` 200 aur `database: connected` check karo; phir dev server restart karo. |
| `.env` save karne ke baad bhi purana connection | `Ctrl+C` se `npm run dev` band karo, phir dobara `npm run dev`; `.env` sirf server start hone par parhta hai. |

---

## 11. Live deploy se pehle

- `0.0.0.0/0` hata do aur sirf apne server ka IP allowlist me rakho. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) [5](https://docs.atlas.mongodb.com/tutorial/whitelist-connection-ip-address)
- `ADMIN_PASSWORD` aur `JWT_SECRET` strong values se replace karo.
- `.env` kabhi GitHub par commit mat karo; URI me database password hota hai. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases)
- Real payment gateway (Tap / HyperPay / Stripe) connect karo.
- Free M0 development/learning ke liye hai; production me paid tier aur backups use karo. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view)

---

## Official / reference links

1. [1](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial) — MongoDB Atlas tutorial: account, cluster, network access, database user, connection string.
2. [2](https://www.mongodb.com/docs/atlas/driver-connection/) — Atlas driver connection: IP access list, database users, Drivers, SRV string, password escaping.
3. [3](https://oneuptime.com/blog/post/2026-03-31-mongodb-atlas-free-tier-setup/view) — 2026 free-tier UI flow: Build a Database, M0, Create Deployment, Security Quickstart.
4. [4](https://geekyscript.com/tutorial/mongodb/mongodb-atlas-and-cloud-databases) — password save warning, default firewall block, `.env` safety.
5. [5](https://docs.atlas.mongodb.com/tutorial/whitelist-connection-ip-address) — IP access list entries aur changing public IP.
