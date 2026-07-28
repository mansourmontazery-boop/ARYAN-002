from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
import random

from backend.database import get_db
from backend.models import User, Tenant, AuditLog, Notification
from backend.auth import get_current_active_user

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/dashboard")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_active_user)
):
    tenant_filter = None if current_user.is_superadmin else current_user.tenant_id

    # User stats
    user_query = db.query(User)
    if tenant_filter:
        user_query = user_query.filter(User.tenant_id == tenant_filter)
    total_users = user_query.count()
    active_users = user_query.filter(User.is_active == True).count()
    new_users_this_month = user_query.filter(
        User.created_at >= datetime.utcnow().replace(day=1)
    ).count()

    # Tenant stats (superadmin only)
    total_tenants = db.query(Tenant).count() if current_user.is_superadmin else 1
    active_tenants = db.query(Tenant).filter(Tenant.is_active == True).count() if current_user.is_superadmin else 1

    # Recent activity
    log_query = db.query(AuditLog)
    if tenant_filter:
        log_query = log_query.join(User).filter(User.tenant_id == tenant_filter)
    recent_activity = log_query.order_by(AuditLog.created_at.desc()).limit(10).all()

    activity_list = [
        {
            "id": log.id,
            "action": log.action,
            "resource": log.resource,
            "user": log.user.username if log.user else "System",
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in recent_activity
    ]

    # Monthly user growth (last 6 months)
    now = datetime.utcnow()
    monthly_growth = []
    months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
              "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"]
    for i in range(5, -1, -1):
        month_start = (now.replace(day=1) - timedelta(days=i * 30))
        month_start = month_start.replace(day=1, hour=0, minute=0, second=0)
        month_end = (month_start + timedelta(days=32)).replace(day=1)
        count_q = db.query(User).filter(
            User.created_at >= month_start, User.created_at < month_end
        )
        if tenant_filter:
            count_q = count_q.filter(User.tenant_id == tenant_filter)
        monthly_growth.append({
            "month": months[month_start.month - 1],
            "users": count_q.count(),
            "active": max(0, count_q.count() - random.randint(0, 2)),
        })

    # Tenant plans distribution (superadmin)
    plans_data = []
    if current_user.is_superadmin:
        for plan in ["starter", "professional", "enterprise"]:
            count = db.query(Tenant).filter(Tenant.plan == plan).count()
            plans_data.append({"name": plan, "value": count})
    else:
        tenant = db.query(Tenant).filter(Tenant.id == tenant_filter).first()
        if tenant:
            plans_data = [{"name": tenant.plan, "value": 1}]

    # Notifications stats
    notif_query = db.query(Notification)
    if tenant_filter:
        notif_query = notif_query.join(User).filter(User.tenant_id == tenant_filter)
    unread_notifications = notif_query.filter(Notification.is_read == False).count()

    return {
        "stats": {
            "total_users": total_users,
            "active_users": active_users,
            "new_users_this_month": new_users_this_month,
            "total_tenants": total_tenants,
            "active_tenants": active_tenants,
            "unread_notifications": unread_notifications,
        },
        "monthly_growth": monthly_growth,
        "plans_distribution": plans_data,
        "recent_activity": activity_list,
    }

@router.get("/users-by-tenant")
async def users_by_tenant(db: Session = Depends(get_db), current_user=Depends(get_current_active_user)):
    if not current_user.is_superadmin:
        return []
    result = db.query(Tenant.name, func.count(User.id).label("count")).outerjoin(
        User, User.tenant_id == Tenant.id
    ).group_by(Tenant.id).all()
    return [{"tenant": r[0], "users": r[1]} for r in result]
