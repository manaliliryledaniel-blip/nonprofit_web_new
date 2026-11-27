# Good Paws Rescue

Vite + React public site, a Laravel 11/12 REST CMS backed by MySQL, and the existing Express donation service.

## What the CMS includes

- Public endpoints at `/api/cms` for active page blocks, published stories and categories, and adoptable pets. Stories support category, search, featured, and pagination filters.
- Sanctum protected editorial endpoints for blocks, stories, categories, and pets, plus email/password login and pasted personal access tokens.
- MySQL tables: `users`, `personal_access_tokens`, `categories`, `posts`, `tags`, `post_tag`, `cms_blocks`, and `adoptable_pets`.
- `CmsSeeder` seeds the default admin (`admin@petnonprofit.test` / `password`), categories, sample rescue stories, page content, and adoptable pets. Change the demo password before using this outside local development.
- React reads home page content, stories, and adoptable pets from Laravel. Fallback content keeps the site usable if the API is offline.

## Local setup on Windows

Install PHP 8.2+, Composer, Node.js, and XAMPP. In XAMPP Control Panel start **MySQL** (Apache is optional if you use `php artisan serve`). Open <http://localhost/phpmyadmin>, choose **New**, create a database named `good_paws`, and select `utf8mb4_unicode_ci` if offered.

### Laravel API (PowerShell)

```powershell
Set-Location 'C:\Users\manal\Downloads\nonprofit_web_new-main\nonprofit_web_new-main\backend'
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Open `backend\.env` and set these values (the checked-in example already has these defaults):

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=good_paws
DB_USERNAME=root
DB_PASSWORD=
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

If your XAMPP MySQL root user has a password, enter it as `DB_PASSWORD`. Then run:

```powershell
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000
```

`migrate:fresh` drops and recreates every table in the configured database, so use it only for a fresh local setup. To keep existing data, use `php artisan migrate --seed` instead.

### Laravel API (Command Prompt)

```bat
cd /d C:\Users\manal\Downloads\nonprofit_web_new-main\nonprofit_web_new-main\backend
composer install
copy .env.example .env
php artisan key:generate
notepad .env
```

Set the same MySQL values shown above in Notepad, save, then run:

```bat
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000
```

### React/Vite site

In a second terminal, from the project root:

PowerShell:
```powershell
Set-Location 'C:\Users\manal\Downloads\nonprofit_web_new-main\nonprofit_web_new-main'
npm install
npm run dev
```

Command Prompt:
```bat
cd /d C:\Users\manal\Downloads\nonprofit_web_new-main\nonprofit_web_new-main
npm install
npm run dev
```

Open the Vite URL printed in the terminal, normally <http://localhost:5173>. For a separately hosted API, create a root `.env.local` containing `VITE_API_BASE_URL=http://127.0.0.1:8000/api` and restart Vite. The default is already that API address.

### Donation service

Donations continue to use the existing Express service. In another root terminal run `npm run server`; set `STRIPE_SECRET_KEY` in the root `.env` if you want to test Stripe donations.

## Admin and verification

Open <http://localhost:5173/admin/cms> and sign in with `admin@petnonprofit.test` / `password`. Alternatively, create a Sanctum token in another terminal:

```powershell
Set-Location 'C:\Users\manal\Downloads\nonprofit_web_new-main\nonprofit_web_new-main\backend'
php artisan tinker
```

At the Tinker prompt:

```php
App\Models\User::where('email', 'admin@petnonprofit.test')->first()->createToken('cms-admin')->plainTextToken;
```

Paste the printed token into the access-token form on `/admin/cms`. Create or edit a story and publish it. The record is stored in phpMyAdmin under `posts`, while its category relation appears under `categories`; reload `/blog` to see the published story. Page blocks and pet records are editable in the dashboard and stored in `cms_blocks` and `adoptable_pets`.

## API quick reference

- `GET /api/cms/blocks?section=hero`
- `GET /api/cms/posts?category=rescue-stories&featured=true&q=Juniper`
- `GET /api/cms/posts/{slug}`, `GET /api/cms/categories`, `GET /api/cms/pets?species=dog`
- `POST /api/cms/login` with email/password
- Bearer-token CRUD under `/api/cms/admin/blocks`, `/posts`, `/categories`, and `/pets`
