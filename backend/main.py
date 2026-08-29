from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os

from backend.database import engine, SessionLocal, Base
from backend.models import User, Tenant, Role, UserRole, Notification, PlatformModule
from backend.auth import get_password_hash

# Import all models to register them
import backend.models

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Enterprise Platform API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
from backend.routers import auth, users, roles, tenants, analytics, notifications, reports, modules, engineering
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(roles.router, prefix="/api")
app.include_router(tenants.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(modules.router, prefix="/api")
app.include_router(engineering.router, prefix="/api")

@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0.0"}

def seed_database():
    """Seed the database with initial data"""
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(User).count() > 0:
            return

        # Create default tenant
        tenant = Tenant(
            name="آریان اینترپرایز",
            slug="aryan",
            plan="enterprise",
            max_users=1000,
            settings={"theme": "dark", "language": "fa"},
        )
        db.add(tenant)
        db.flush()

        # Create system roles
        superadmin_role = Role(
            name="سوپرادمین",
            description="دسترسی کامل به تمام بخش‌ها",
            permissions=[
                "users:read", "users:create", "users:update", "users:delete",
                "roles:read", "roles:create", "roles:update", "roles:delete",
                "tenants:read", "tenants:create", "tenants:update", "tenants:delete",
                "reports:read", "reports:create",
                "notifications:read", "notifications:manage",
                "analytics:read", "settings:manage",
            ],
            is_system=True,
            tenant_id=tenant.id,
        )
        admin_role = Role(
            name="مدیر",
            description="مدیریت کاربران و گزارش‌ها",
            permissions=[
                "users:read", "users:create", "users:update",
                "roles:read", "reports:read", "reports:create",
                "notifications:read", "analytics:read",
            ],
            is_system=True,
            tenant_id=tenant.id,
        )
        manager_role = Role(
            name="ناظر",
            description="مشاهده داده‌ها و گزارش‌گیری",
            permissions=[
                "users:read", "reports:read", "analytics:read", "notifications:read",
            ],
            is_system=True,
            tenant_id=tenant.id,
        )
        user_role = Role(
            name="کاربر عادی",
            description="دسترسی پایه",
            permissions=["notifications:read"],
            is_system=True,
            tenant_id=tenant.id,
        )
        db.add_all([superadmin_role, admin_role, manager_role, user_role])
        db.flush()

        # Create superadmin user
        admin = User(
            username="admin",
            email="admin@aryan.enterprise",
            full_name="مدیر سیستم",
            hashed_password=get_password_hash("Admin@123"),
            is_superadmin=True,
            tenant_id=tenant.id,
        )
        db.add(admin)
        db.flush()

        # Assign superadmin role
        db.add(UserRole(user_id=admin.id, role_id=superadmin_role.id))

        # Create demo users
        demo_users = [
            ("sara.manager", "sara@aryan.enterprise", "سارا احمدی", "Manager@123", admin_role.id),
            ("ali.viewer", "ali@aryan.enterprise", "علی رضایی", "Viewer@123", manager_role.id),
            ("maryam.user", "maryam@aryan.enterprise", "مریم محمدی", "User@123", user_role.id),
        ]
        for username, email, full_name, password, role_id in demo_users:
            u = User(
                username=username, email=email, full_name=full_name,
                hashed_password=get_password_hash(password),
                tenant_id=tenant.id,
            )
            db.add(u)
            db.flush()
            db.add(UserRole(user_id=u.id, role_id=role_id))

            # Add welcome notification
            db.add(Notification(
                user_id=u.id,
                title="خوش آمدید به پلتفرم آریان",
                message="به پلتفرم اینترپرایز آریان خوش آمدید. برای شروع کار به داشبورد مراجعه کنید.",
                type="success",
            ))

        # Add notifications for admin
        for title, message, ntype in [
            ("کاربران جدید", "۳ کاربر جدید در هفته گذشته ثبت‌نام کردند", "info"),
            ("گزارش ماهانه", "گزارش ماه جاری آماده است", "success"),
            ("بروزرسانی سیستم", "نسخه جدید سیستم نصب شد", "warning"),
        ]:
            db.add(Notification(user_id=admin.id, title=title, message=message, type=ntype))

        # Create additional tenants
        t2 = Tenant(name="شرکت فناوری پارس", slug="pars-tech", plan="professional", max_users=50)
        t3 = Tenant(name="گروه صنعتی رها", slug="raha-group", plan="starter", max_users=10)
        db.add_all([t2, t3])
        db.flush()

        # Add users for other tenants
        for i, (tenant_obj, plan) in enumerate([(t2, "professional"), (t3, "starter")]):
            for j in range(3):
                u = User(
                    username=f"user_{i}_{j}",
                    email=f"user{i}{j}@tenant{i}.com",
                    full_name=f"کاربر {i}-{j}",
                    hashed_password=get_password_hash("User@123"),
                    tenant_id=tenant_obj.id,
                )
                db.add(u)

        db.commit()
        print("✅ Database seeded successfully")

    except Exception as e:
        db.rollback()
        print(f"❌ Seed error: {e}")
    finally:
        db.close()


def seed_platform_modules():
    """Create the module registry without changing existing tenant data."""
    module_rows = [
        ("core_home", "هسته + HOME", "Core + HOME", "هسته مرکزی و هاب اصلی پلتفرم", "/home", "ماژول ۰", "#7c3aed", True, 0),
        ("splash", "صفحه آغازین", "Splash Page", "ورودی هوشمند و معرفی پلتفرم", "/", "ماژول ۱", "#6366f1", True, 1),
        ("crypto", "رمزارز ARYAN", "ARYAN Crypto", "کوین بومی پلتفرم و تسویه جهانی", "/crypto", "ماژول ۲", "#8b5cf6", False, 2),
        ("email", "ایمیل", "Email", "سیستم ایمیل داخلی امن پلتفرم", "/email", "ماژول ۳", "#64748b", False, 3),
        ("store", "فروشگاه ARYAN", "ARYAN Store", "فروشگاه محصولات و کالاهای متنوع", "/store", "ماژول ۴", "#10b981", False, 4),
        ("customer_club", "باشگاه مشتریان", "Customer Club", "سطوح وفاداری و جوایز مشتریان", "/club/customers", "ماژول ۵", "#f97316", False, 5),
        ("marketer_club", "باشگاه بازاریابان", "Marketer Club", "پاداش و ابزارهای بازاریابان", "/club/marketers", "ماژول ۶", "#eab308", False, 6),
        ("company", "خدمات شرکت‌ها", "Company Services", "خدمات بازرگانی، مهندسی، پروژه و حقوقی", "/enterprise", "ماژول ۷", "#3b82f6", True, 7),
        ("social", "شبکه اجتماعی", "Social Network", "شبکه اجتماعی یکپارچه پلتفرم", "/social", "ماژول ۸", "#ec4899", False, 8),
        ("forum", "تالار گفتگو", "Forum", "تبادل نظر تخصصی جامعه", "/forum", "ماژول ۹", "#06b6d4", False, 9),
        ("exchange", "صرافی ARYAN", "ARYAN Exchange", "معاملات رمزارز، طلا، نفت و ارز", "/exchange", "ماژول ۱۰", "#f59e0b", False, 10),
        ("news", "اخبار", "News", "اخبار بازارهای مالی و فناوری", "/news", "ماژول ۱۱", "#84cc16", False, 11),
        ("research", "پژوهش", "Research", "تحلیل‌ها و گزارش‌های تخصصی", "/research", "ماژول ۱۲", "#a78bfa", False, 12),
        ("about", "درباره ما", "About", "معرفی پلتفرم و تیم آریان", "/about", "ماژول ۱۳", "#94a3b8", False, 13),
    ]

    db = SessionLocal()
    try:
        for key, name, name_en, description, route, chapter, color, is_active, sort_order in module_rows:
            module = db.query(PlatformModule).filter(PlatformModule.key == key).first()
            if module:
                continue
            db.add(PlatformModule(
                key=key,
                name=name,
                name_en=name_en,
                description=description,
                route=route,
                chapter=chapter,
                color=color,
                is_active=is_active,
                sort_order=sort_order,
            ))
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"❌ Module seed error: {e}")
    finally:
        db.close()

# Seed on startup
seed_database()
seed_platform_modules()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
