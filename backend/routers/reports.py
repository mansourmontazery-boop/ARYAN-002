from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from sqlalchemy import func

from backend.database import get_db
from backend.models import Report, User, Tenant, AuditLog, Notification
from backend.schemas import ReportCreate
from backend.auth import get_current_active_user

router = APIRouter(prefix="/reports", tags=["reports"])

def generate_report_data(report_type: str, tenant_id, db: Session, current_user) -> dict:
    now = datetime.utcnow()

    if report_type == "users":
        q = db.query(User)
        if not current_user.is_superadmin and tenant_id:
            q = q.filter(User.tenant_id == tenant_id)
        active = q.filter(User.is_active == True).count()
        inactive = q.filter(User.is_active == False).count()
        new_month = q.filter(User.created_at >= now.replace(day=1)).count()
        
        daily = []
        for i in range(6, -1, -1):
            day = now - timedelta(days=i)
            dq = q.filter(
                User.created_at >= day.replace(hour=0, minute=0, second=0),
                User.created_at < (day + timedelta(days=1)).replace(hour=0, minute=0, second=0)
            )
            daily.append({"day": day.strftime("%A"), "count": dq.count()})

        return {
            "summary": {"total": q.count(), "active": active, "inactive": inactive, "new_this_month": new_month},
            "daily_registrations": daily,
        }

    elif report_type == "activity":
        q = db.query(AuditLog)
        if not current_user.is_superadmin and tenant_id:
            q = q.join(User).filter(User.tenant_id == tenant_id)

        actions = db.query(
            AuditLog.action, func.count(AuditLog.id).label("count")
        )
        if not current_user.is_superadmin and tenant_id:
            actions = actions.join(User).filter(User.tenant_id == tenant_id)
        actions = actions.group_by(AuditLog.action).all()

        daily = []
        for i in range(6, -1, -1):
            day = now - timedelta(days=i)
            dq = q.filter(
                AuditLog.created_at >= day.replace(hour=0, minute=0, second=0),
                AuditLog.created_at < (day + timedelta(days=1)).replace(hour=0)
            )
            daily.append({"day": day.strftime("%A"), "count": dq.count()})

        return {
            "summary": {"total_events": q.count()},
            "actions_breakdown": [{"action": a[0], "count": a[1]} for a in actions],
            "daily_activity": daily,
        }

    elif report_type == "tenants":
        tenants = db.query(Tenant).all()
        plan_counts = {"starter": 0, "professional": 0, "enterprise": 0}
        for t in tenants:
            plan_counts[t.plan] = plan_counts.get(t.plan, 0) + 1
        return {
            "summary": {"total": len(tenants), "active": sum(1 for t in tenants if t.is_active)},
            "by_plan": [{"plan": k, "count": v} for k, v in plan_counts.items()],
        }

    return {}

@router.get("/")
async def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Report)
    if not current_user.is_superadmin and current_user.tenant_id:
        query = query.filter(Report.tenant_id == current_user.tenant_id)
    reports = query.order_by(Report.created_at.desc()).all()
    return [
        {
            "id": r.id, "title": r.title, "description": r.description,
            "type": r.type, "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in reports
    ]

@router.post("/generate")
async def generate_report(
    body: ReportCreate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    data = generate_report_data(body.type, body.tenant_id or current_user.tenant_id, db, current_user)
    report = Report(
        title=body.title, description=body.description,
        type=body.type, tenant_id=body.tenant_id or current_user.tenant_id,
        created_by=current_user.id, data=data, status="completed",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {
        "id": report.id, "title": report.title, "type": report.type,
        "status": report.status, "data": report.data,
        "created_at": report.created_at.isoformat(),
    }

@router.get("/{report_id}")
async def get_report(
    report_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="گزارش یافت نشد")
    return {
        "id": report.id, "title": report.title, "description": report.description,
        "type": report.type, "status": report.status, "data": report.data,
        "created_at": report.created_at.isoformat(),
    }
