# پلتفرم اینترپرایز آریان

## معماری پروژه

**Stack فنی:**
- **Frontend:** React 19 + Vite + Tailwind CSS v4 (port 5000)
- **Backend:** FastAPI + SQLAlchemy + PostgreSQL (port 8000)
- **Auth:** JWT + bcrypt (از کتابخانه bcrypt مستقیم، نه passlib)
- **Charts:** Recharts

## راه‌اندازی

```bash
# هر دو سرور با هم اجرا می‌شوند:
bash start.sh
```

- **Frontend proxy:** Vite `/api` را به `localhost:8000` پروکسی می‌کند
- **Database:** PostgreSQL (از DATABASE_URL محیط)

## حساب پیش‌فرض

| نام کاربری | رمز عبور | سطح دسترسی |
|---|---|---|
| `admin` | `Admin@123` | سوپرادمین |
| `sara.manager` | `Manager@123` | مدیر |
| `ali.viewer` | `Viewer@123` | ناظر |
| `maryam.user` | `User@123` | کاربر عادی |

## ماژول‌ها

1. **احراز هویت** - JWT + Replit Auth headers
2. **مدیریت کاربران** - CRUD + جستجو + صفحه‌بندی
3. **نقش‌ها و دسترسی (RBAC)** - سیستم permission granular
4. **مستاجرین (Multi-tenant)** - مدیریت سازمان‌ها
5. **اعلان‌ها** - real-time + broadcast
6. **گزارش‌گیری** - انواع گزارش با نمودار
7. **داشبورد آنالیتیکس** - نمودارهای واقعی از DB

## ساختار فایل‌ها

```
backend/
  main.py          ← FastAPI app + seed data
  auth.py          ← JWT auth + bcrypt
  models.py        ← SQLAlchemy models
  schemas.py       ← Pydantic schemas
  database.py      ← DB connection
  routers/
    auth.py
    users.py
    roles.py
    tenants.py
    analytics.py
    notifications.py
    reports.py

src/
  App.jsx
  contexts/AuthContext.jsx
  api/client.js
  components/
    Layout.jsx / Sidebar.jsx / Header.jsx
    PrivateRoute.jsx
  pages/
    Login.jsx / Dashboard.jsx / Users.jsx
    Roles.jsx / Tenants.jsx / Notifications.jsx / Reports.jsx
```

## نکات مهم

- از `passlib` استفاده نشده (ناسازگار با bcrypt 5.x) - مستقیماً از `bcrypt` استفاده شده
- Tailwind v4 نیاز به `@tailwindcss/postcss` دارد نه `tailwindcss` در postcss
- `start.sh` هر دو سرور را مدیریت می‌کند

## User Preferences

- زبان ارتباطی: فارسی
- طراحی: dark theme اینترپرایز، RTL
