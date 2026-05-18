# Deploy UniPYQ Hub (free tier, ~15 min)

You'll deploy three services + a database. Estimated cost: **$0/month**.

| Component | Host | Free tier |
| --- | --- | --- |
| MongoDB | MongoDB Atlas | M0 cluster (512 MB) |
| Backend (Express + Socket.IO) | Render | 512 MB web service, sleeps after 15 min idle |
| File storage | Cloudflare R2 | 10 GB + 1M reads/mo |
| Admin Web (Next.js) | Vercel | Hobby |
| Mobile Web | Vercel | Hobby |

> Native Android/iOS builds use Expo EAS - see "Native builds" at the end. The web build deployed here works on phones too.

## 0. Merge the scaffold to `main`

The scaffold lives on `feat/unipyq-hub-scaffold`. Most platforms deploy from `main`, so:

- Open https://github.com/sachin235chauhan/Study-Hub/pull/1 and click **Merge pull request**, or run:
  ```bash
  gh pr merge 1 --squash --delete-branch
  ```

## 1. MongoDB Atlas (~3 min)

1. https://cloud.mongodb.com -> Sign up -> create an **M0 free** cluster.
2. **Database Access** -> Add user (e.g. `unipyq` / strong password). Save them.
3. **Network Access** -> Add IP -> **Allow access from anywhere** (`0.0.0.0/0`) for now.
4. **Connect** -> **Drivers** -> copy the SRV URI:
   ```
   mongodb+srv://unipyq:<password>@cluster0.xxxxx.mongodb.net/unipyq?retryWrites=true&w=majority
   ```
   Replace `<password>`. Note the `/unipyq` database name at the end.

## 2. Cloudflare R2 storage (~3 min, optional but recommended)

The backend will work without this - it uses local disk - but Render's free dyno wipes the disk on every restart. Hooking up R2 takes 3 minutes.

1. https://dash.cloudflare.com -> R2 -> **Create bucket** -> name it `unipyq-files`.
2. Bucket -> **Settings** -> **Public access** -> enable, copy the **Public R2.dev URL** (looks like `https://pub-xxxx.r2.dev`).
3. R2 home -> **Manage R2 API Tokens** -> **Create API token** with **Object Read & Write** for that bucket. Copy the **Access Key ID**, **Secret Access Key**, and **Endpoint** (`https://<account>.r2.cloudflarestorage.com`).

## 3. Backend on Render (~5 min)

1. https://dashboard.render.com -> **New** -> **Blueprint**.
2. Connect the `sachin235chauhan/Study-Hub` repo. Render will detect [`render.yaml`](./render.yaml).
3. Click **Apply**. The service `unipyq-backend` is created.
4. Open the service -> **Environment** -> set:
   ```
   MONGO_URI       = <Atlas SRV URI from step 1>
   CORS_ORIGIN     = https://unipyq-admin.vercel.app,https://unipyq-mobile.vercel.app
   ```
   (You'll know the exact Vercel URLs after step 4. Come back and paste them.)

   If you set up R2 in step 2:
   ```
   S3_ENDPOINT          = https://<account>.r2.cloudflarestorage.com
   S3_REGION            = auto
   S3_BUCKET            = unipyq-files
   S3_ACCESS_KEY        = <R2 access key id>
   S3_SECRET_KEY        = <R2 secret>
   S3_FORCE_PATH_STYLE  = true
   S3_PUBLIC_BASE_URL   = https://pub-xxxx.r2.dev
   ```
5. **Manual Deploy** -> **Clear build cache & deploy**.
6. When live, hit `https://unipyq-backend.onrender.com/health` -> should return `{"ok":true,...}`. Save this URL.

> First boot after sleep takes ~30 s on the free tier. That's the catch.

## 4. Admin Web on Vercel (~2 min)

1. https://vercel.com -> **Add New** -> **Project** -> import `sachin235chauhan/Study-Hub`.
2. **Root Directory**: `admin-web`. Framework: Next.js (auto-detected).
3. **Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL = https://unipyq-backend.onrender.com
   ```
4. **Deploy**. URL will be something like `https://study-hub-admin.vercel.app`.

## 5. Mobile Web on Vercel (~2 min)

1. **Add New** -> **Project** -> same repo, **Root Directory**: `mobile`.
2. Framework preset: **Other** (Vercel will pick up `mobile/vercel.json`).
3. Environment Variables:
   ```
   EXPO_PUBLIC_API_URL = https://unipyq-backend.onrender.com
   ```
4. **Deploy**.

## 6. Wire CORS

Go back to Render -> `unipyq-backend` -> Environment -> set `CORS_ORIGIN` to the two Vercel URLs separated by commas, save (auto-redeploys).

## 7. Smoke test

```bash
# Backend healthy?
curl https://unipyq-backend.onrender.com/health

# Register a user
curl -X POST https://unipyq-backend.onrender.com/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"me@example.com","password":"password123","name":"Me"}'
```

Open the admin web URL, sign in. To make yourself **super_admin**, in Atlas Data Explorer flip your user document's `role` field to `super_admin`. Then you can approve PYQs and create universities.

## Native Android / iOS

The mobile codebase is React Native + Expo. To ship to the stores:

```bash
cd mobile
npm i -g eas-cli
eas login
eas build:configure
EXPO_PUBLIC_API_URL=https://unipyq-backend.onrender.com eas build -p android --profile production
EXPO_PUBLIC_API_URL=https://unipyq-backend.onrender.com eas build -p ios     --profile production
```

EAS Build is free for ~30 builds/month. Submission to Play / App Store needs developer accounts ($25 one-time / $99 per year).

## Known limitations of the free path

- Render free dyno **sleeps after 15 min idle** - first request takes ~30 s. Upgrade to Starter ($7/mo) to avoid.
- Atlas M0 has 512 MB. Fine for hundreds of users; upgrade later.
- Without R2, uploaded PDFs disappear when Render restarts. Set up R2 (it's free).
