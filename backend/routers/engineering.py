import base64
import binascii
import csv
import html
import io
import json
import math
import os
import uuid
import zipfile
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.auth import get_current_active_user
from backend.database import get_db
from backend.models import EngineeringJob, User

router = APIRouter(prefix="/engineering", tags=["engineering"])

STORAGE_ROOT = Path(os.getenv("ENGINEERING_STORAGE_PATH", "uploads/engineering"))
ALLOWED_EXTENSIONS = {".rvt", ".rfa", ".ifc", ".obj", ".dwg", ".dxf"}
MAX_MODEL_BYTES = 25 * 1024 * 1024


class EngineeringJobRequest(BaseModel):
    project_name: str = Field(min_length=2, max_length=255)
    model_filename: str = Field(min_length=1, max_length=255)
    model_size: int = Field(ge=0, le=MAX_MODEL_BYTES)
    model_content: str | None = None
    system_type: str = Field(default="hvac", max_length=80)
    floor_area: float = Field(default=1000, gt=0, le=1_000_000)
    airflow: float = Field(default=12000, gt=0, le=10_000_000)
    duct_velocity: float = Field(default=6, gt=0.5, le=20)
    water_flow: float = Field(default=2.5, gt=0, le=1000)


class DesignPackageRequest(BaseModel):
    project_name: str = Field(min_length=2, max_length=255)
    building_type: str = Field(default="office", max_length=80)
    city: str = Field(default="تهران", min_length=2, max_length=120)
    floors: int = Field(default=3, ge=1, le=200)
    floor_area: float = Field(default=1000, gt=0, le=1_000_000)
    floor_height: float = Field(default=3.2, gt=2, le=15)
    soil_type: str = Field(default="نوع ۳", max_length=80)
    has_architecture_plan: bool = False
    architecture_filename: str | None = Field(default=None, max_length=255)
    architecture_size: int = Field(default=0, ge=0, le=MAX_MODEL_BYTES)
    architecture_content: str | None = None
    disciplines: list[str] = Field(default_factory=lambda: ["architecture", "structure", "electrical", "mechanical"])


def _safe_filename(filename: str) -> str:
    return Path(filename).name.replace(" ", "_")


def _make_obj(width_mm: float, height_mm: float, length_mm: float) -> str:
    """Create a simple, valid OBJ coordination envelope for the calculated duct."""
    w, h, l = width_mm / 1000, height_mm / 1000, length_mm / 1000
    vertices = [
        (0, 0, 0), (l, 0, 0), (l, w, 0), (0, w, 0),
        (0, 0, h), (l, 0, h), (l, w, h), (0, w, h),
    ]
    faces = [(1, 2, 3, 4), (5, 8, 7, 6), (1, 5, 6, 2),
             (2, 6, 7, 3), (3, 7, 8, 4), (5, 1, 4, 8)]
    lines = ["# ARYAN Engineering - preliminary duct envelope", "o Calculated_Duct"]
    lines.extend(f"v {x:.4f} {y:.4f} {z:.4f}" for x, y, z in vertices)
    lines.extend("f " + " ".join(map(str, face)) for face in faces)
    return "\n".join(lines) + "\n"


def _make_dxf(width_mm: float, height_mm: float, length_mm: float) -> str:
    """Create a minimal ASCII DXF with plan and section outlines."""
    plan = [(0, 0), (length_mm, 0), (length_mm, width_mm), (0, width_mm), (0, 0)]
    section = [(0, 2000), (length_mm, 2000), (length_mm, 2000 + height_mm),
               (0, 2000 + height_mm), (0, 2000)]
    entities = []
    for points, layer in ((plan, "DUCT_PLAN"), (section, "DUCT_SECTION")):
        for start, end in zip(points, points[1:]):
            entities.extend([
                "0", "LINE", "8", layer, "10", str(round(start[0], 2)),
                "20", str(round(start[1], 2)), "30", "0",
                "11", str(round(end[0], 2)), "21", str(round(end[1], 2)), "31", "0",
            ])
    return "\n".join(["0", "SECTION", "2", "ENTITIES", *entities, "0", "ENDSEC", "0", "EOF", ""])


def _serialize_job(job: EngineeringJob) -> dict:
    return {
        "id": job.id,
        "project_name": job.project_name,
        "original_filename": job.original_filename,
        "system_type": job.system_type,
        "status": job.status,
        "input_data": job.input_data or {},
        "outputs": job.outputs or {},
        "created_at": job.created_at.isoformat() if job.created_at else None,
    }


def _make_booklet_html(project: dict, discipline_name: str, calculations: dict) -> str:
    rows = "".join(
        f"<tr><td>{html.escape(str(label))}</td><td>{html.escape(str(value))}</td></tr>"
        for label, value in calculations.items()
    )
    return f"""<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>دفترچه محاسبات - {html.escape(discipline_name)}</title>
<style>
body{{font-family:Tahoma,Arial,sans-serif;max-width:900px;margin:40px auto;color:#172033;line-height:1.8}}
h1{{color:#4338ca;border-bottom:3px solid #6366f1;padding-bottom:12px}}
.meta{{background:#f1f5f9;padding:16px;border-radius:10px;margin:20px 0}}
table{{width:100%;border-collapse:collapse;margin:20px 0}}
td{{border:1px solid #cbd5e1;padding:10px}}td:first-child{{font-weight:bold;width:42%;background:#f8fafc}}
.notice{{background:#fff7ed;border:1px solid #fdba74;padding:14px;border-radius:8px}}
</style></head><body>
<h1>دفترچه محاسبات اولیه — {html.escape(discipline_name)}</h1>
<div class="meta"><b>پروژه:</b> {html.escape(project["project_name"])}<br>
<b>نوع ساختمان:</b> {html.escape(project["building_type"])}<br>
<b>موقعیت:</b> {html.escape(project["city"])}<br>
<b>تعداد طبقات:</b> {project["floors"]} — <b>زیربنای هر طبقه:</b> {project["floor_area"]} m²</div>
<table>{rows}</table>
<div class="notice">این دفترچه خروجی اولیه برای هماهنگی طراحی است و پیش از اجرا باید توسط مهندس ذی‌صلاح کنترل، تکمیل و تأیید شود.</div>
</body></html>"""


def _make_clash_report(project: dict, has_architecture_plan: bool) -> str:
    source_note = (
        "نقشه معماری دریافت شده است، اما برای بررسی هندسی باید به مدل سه‌بعدی native یا IFC تبدیل شود."
        if has_architecture_plan
        else "برای اجرای بررسی هندسی، دریافت مدل سه‌بعدی معماری یا IFC ضروری است."
    )
    checks = [
        ("معماری ↔ سازه", "هم‌پوشانی بازشوها، دیوارها و اعضای سازه‌ای"),
        ("سازه ↔ مکانیک", "عبور کانال‌ها و رایزرها از تیر، ستون و سقف"),
        ("برق ↔ مکانیک", "فضای مشترک رایزرها و مسیرهای خدماتی"),
        ("تجهیزات ↔ معماری", "فضای سرویس و دسترسی تجهیزات"),
    ]
    rows = "".join(
        f"<tr><td>{html.escape(pair)}</td><td>{html.escape(check)}</td>"
        f"<td class='pending'>نیازمند مدل BIM</td><td>{html.escape(source_note)}</td></tr>"
        for pair, check in checks
    )
    return f"""<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>گزارش آمادگی تشخیص تداخل - {html.escape(project["project_name"])}</title>
<style>
body{{font-family:Tahoma,Arial,sans-serif;max-width:1000px;margin:40px auto;color:#172033;line-height:1.8}}
h1{{color:#4338ca;border-bottom:3px solid #6366f1;padding-bottom:12px}}
.meta{{background:#f1f5f9;padding:16px;border-radius:10px;margin:20px 0}}
table{{width:100%;border-collapse:collapse;margin:20px 0}}
th,td{{border:1px solid #cbd5e1;padding:10px;text-align:right}}
th{{background:#e2e8f0}}td:first-child{{font-weight:bold}}
.pending{{color:#b45309;font-weight:bold;background:#fffbeb}}
.notice{{background:#fff7ed;border:1px solid #fdba74;padding:14px;border-radius:8px}}
</style></head><body>
<h1>گزارش آمادگی تشخیص تداخل</h1>
<div class="meta"><b>پروژه:</b> {html.escape(project["project_name"])}<br>
<b>موقعیت:</b> {html.escape(project["city"])}<br>
<b>طبقات:</b> {project["floors"]} — <b>زیربنای کل:</b> {project["floor_area"] * project["floors"]} m²</div>
<table><thead><tr><th>جفت رشته</th><th>کنترل مورد انتظار</th><th>وضعیت</th><th>یادداشت</th></tr></thead>
<tbody>{rows}</tbody></table>
<div class="notice">این گزارش، ماتریس کنترل اولیه است و تشخیص برخورد واقعی انجام نشده است. نتیجه نهایی باید پس از دریافت مدل‌های BIM و توسط مهندس هماهنگ‌کننده کنترل شود.</div>
</body></html>"""


def _make_takeoff_csv(project: dict, body: DesignPackageRequest) -> str:
    total_area = body.floor_area * body.floors
    rows = [
        ["رشته", "آیتم", "واحد", "مقدار تخمینی", "سطح اعتبار"],
        ["معماری", "زیربنای کل", "m²", round(total_area, 2), "برآورد اولیه"],
        ["سازه", "حجم تقریبی بتن", "m³", round(total_area * 0.35, 2), "برآورد اولیه"],
        ["سازه", "وزن تقریبی میلگرد", "ton", round(total_area * 0.045, 2), "برآورد اولیه"],
        ["تأسیسات برقی", "طول تقریبی کابل و سیم", "m", round(total_area * 4.5, 2), "برآورد اولیه"],
        ["تأسیسات مکانیکی", "سطح تقریبی کانال", "m²", round(total_area * 0.18, 2), "برآورد اولیه"],
        ["تأسیسات مکانیکی", "طول تقریبی لوله‌کشی", "m", round(total_area * 0.12, 2), "برآورد اولیه"],
    ]
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerows(rows)
    return (
        f"# ARYAN Quantity Takeoff - {project['project_name']}\n"
        "# این فایل برآورد اولیه است و برای خرید یا قرارداد نهایی قابل استناد نیست.\n"
        + output.getvalue()
    )


def _package_discipline_data(body: DesignPackageRequest) -> dict:
    total_area = body.floor_area * body.floors
    return {
        "architecture": {
            "نام بخش": "معماری",
            "زیربنای کل (m²)": round(total_area, 2),
            "تعداد طبقات": body.floors,
            "ارتفاع طبقه (m)": body.floor_height,
            "خروجی": "مدل فضایی اولیه، پلان تیپ و جدول فضاها",
        },
        "structure": {
            "نام بخش": "سازه",
            "بار مرده برآوردی (kN)": round(total_area * 5, 2),
            "بار زنده برآوردی (kN)": round(total_area * 2, 2),
            "دسته خاک": body.soil_type,
            "تعداد طبقات برای مدل سازه": body.floors,
        },
        "electrical": {
            "نام بخش": "تأسیسات برقی",
            "بار متصل برآوردی (kW)": round(total_area * 0.06, 2),
            "بار روشنایی برآوردی (kW)": round(total_area * 0.012, 2),
            "طبقات تحت پوشش": body.floors,
            "خروجی": "پلان روشنایی، پریز و رایزر شماتیک",
        },
        "mechanical": {
            "نام بخش": "تأسیسات مکانیکی",
            "بار سرمایشی برآوردی (kW)": round(total_area * 0.12, 2),
            "دبی هوای اولیه (m³/h)": round(total_area * 8, 2),
            "دبی آب اولیه (L/s)": round(total_area * 0.0025, 2),
            "خروجی": "کانال‌کشی، لوله‌کشی و رایزر شماتیک",
        },
    }


@router.post("/packages")
async def create_design_package(
    body: DesignPackageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    requested = ["architecture", "structure", "electrical", "mechanical"]
    disciplines = [item for item in body.disciplines if item in requested] or requested
    architecture_filename = _safe_filename(body.architecture_filename or "")
    architecture_bytes = b""
    if body.has_architecture_plan:
        if not architecture_filename:
            raise HTTPException(status_code=400, detail="نام فایل نقشه معماری ارسال نشده است")
        extension = Path(architecture_filename).suffix.lower()
        if extension not in ALLOWED_EXTENSIONS and extension not in {".pdf"}:
            raise HTTPException(status_code=400, detail="فرمت نقشه معماری پشتیبانی نمی‌شود")
        if body.architecture_content:
            try:
                architecture_bytes = base64.b64decode(body.architecture_content, validate=True)
            except (ValueError, binascii.Error):
                raise HTTPException(status_code=400, detail="محتوای نقشه معماری معتبر نیست")
        if len(architecture_bytes) > MAX_MODEL_BYTES:
            raise HTTPException(status_code=413, detail="حجم نقشه معماری نباید بیشتر از ۲۵ مگابایت باشد")

    job_id = str(uuid.uuid4())
    job_dir = STORAGE_ROOT / job_id
    output_dir = job_dir / "outputs"
    output_dir.mkdir(parents=True, exist_ok=True)
    if architecture_bytes:
        (job_dir / f"source{Path(architecture_filename).suffix.lower()}").write_bytes(architecture_bytes)

    project = {
        "project_name": body.project_name.strip(),
        "building_type": body.building_type,
        "city": body.city,
        "floors": body.floors,
        "floor_area": body.floor_area,
        "floor_height": body.floor_height,
        "soil_type": body.soil_type,
    }
    discipline_data = _package_discipline_data(body)
    outputs = {}
    files_to_zip = []
    for index, discipline in enumerate(disciplines):
        calculations = discipline_data[discipline]
        stem = f"{index + 1:02d}-{discipline}"
        obj_name, dxf_name, booklet_name = f"{stem}-3d.obj", f"{stem}-2d.dxf", f"{stem}-calculations.html"
        width = max(1000, math.sqrt(body.floor_area) * 25 + index * 150)
        height = max(2500, body.floor_height * 1000 - index * 120)
        length = max(5000, math.sqrt(body.floor_area) * 80)
        (output_dir / obj_name).write_text(_make_obj(width, height, length), encoding="utf-8")
        (output_dir / dxf_name).write_text(_make_dxf(width, height, length), encoding="utf-8")
        (output_dir / booklet_name).write_text(
            _make_booklet_html(project, calculations["نام بخش"], calculations), encoding="utf-8"
        )
        outputs[discipline] = {
            "name": calculations["نام بخش"],
            "model_3d": {"name": obj_name, "kind": "OBJ", "url": f"/engineering/packages/{job_id}/outputs/{discipline}/model_3d"},
            "plan_2d": {"name": dxf_name, "kind": "DXF", "url": f"/engineering/packages/{job_id}/outputs/{discipline}/plan_2d"},
            "calculations": {"name": booklet_name, "kind": "HTML", "url": f"/engineering/packages/{job_id}/outputs/{discipline}/calculations"},
        }
        files_to_zip.extend([obj_name, dxf_name, booklet_name])

    clash_name = "05-clash-detection-readiness.html"
    takeoff_name = "06-quantity-takeoff.csv"
    (output_dir / clash_name).write_text(
        _make_clash_report(project, body.has_architecture_plan), encoding="utf-8"
    )
    (output_dir / takeoff_name).write_text(
        _make_takeoff_csv(project, body), encoding="utf-8"
    )
    outputs["clash_detection"] = {
        "name": clash_name,
        "kind": "HTML",
        "url": f"/engineering/packages/{job_id}/outputs/project/clash_detection",
    }
    outputs["quantity_takeoff"] = {
        "name": takeoff_name,
        "kind": "CSV",
        "url": f"/engineering/packages/{job_id}/outputs/project/quantity_takeoff",
    }
    files_to_zip.extend([clash_name, takeoff_name])

    zip_name = f"{body.project_name.strip().replace(' ', '_')}-ARYAN-design-package.zip"
    zip_path = output_dir / zip_name
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as archive:
        if architecture_bytes:
            archive.write(job_dir / f"source{Path(architecture_filename).suffix.lower()}", f"00-input/{architecture_filename}")
        for filename in files_to_zip:
            archive.write(output_dir / filename, f"outputs/{filename}")

    outputs["package"] = {
        "name": zip_name,
        "kind": "ZIP",
        "url": f"/engineering/packages/{job_id}/outputs/package",
    }
    job = EngineeringJob(
        id=job_id,
        user_id=current_user.id,
        project_name=body.project_name.strip(),
        original_filename=architecture_filename or "building-information-form",
        system_type="full_design_package",
        status="completed",
        input_data={**project, "has_architecture_plan": body.has_architecture_plan, "disciplines": disciplines},
        outputs=outputs,
        source_path=str(job_dir) if architecture_bytes else None,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return _serialize_job(job)


@router.get("/packages/{job_id}/outputs/{discipline}/{output_kind}")
async def download_package_output(
    job_id: str,
    discipline: str,
    output_kind: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    from fastapi.responses import FileResponse

    job = db.query(EngineeringJob).filter(
        EngineeringJob.id == job_id,
        EngineeringJob.user_id == current_user.id,
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="پروژه یافت نشد")
    if discipline == "package":
        output = job.outputs.get("package")
    elif discipline == "project":
        output = job.outputs.get(output_kind)
    else:
        output = job.outputs.get(discipline, {}).get(output_kind)
    if not output:
        raise HTTPException(status_code=404, detail="خروجی یافت نشد")
    file_path = STORAGE_ROOT / job_id / "outputs" / output["name"]
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="فایل خروجی روی سرور موجود نیست")
    return FileResponse(file_path, filename=file_path.name)


@router.post("/jobs")
async def create_engineering_job(
    body: EngineeringJobRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    filename = _safe_filename(body.model_filename)
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="فرمت فایل پشتیبانی نمی‌شود. RVT، RFA، IFC، DWG یا DXF انتخاب کنید.")

    if body.model_content:
        try:
            model_bytes = base64.b64decode(body.model_content, validate=True)
        except (ValueError, binascii.Error):
            raise HTTPException(status_code=400, detail="محتوای فایل معتبر نیست")
        if len(model_bytes) > MAX_MODEL_BYTES:
            raise HTTPException(status_code=413, detail="حجم فایل نباید بیشتر از ۲۵ مگابایت باشد")
    else:
        model_bytes = b""

    job_id = str(uuid.uuid4())
    job_dir = STORAGE_ROOT / job_id
    job_dir.mkdir(parents=True, exist_ok=True)
    source_path = job_dir / f"source{extension}"
    source_path.write_bytes(model_bytes)

    airflow_m3s = body.airflow / 3600
    duct_area = airflow_m3s / body.duct_velocity
    aspect_ratio = 1.5
    duct_height_m = math.sqrt(duct_area / aspect_ratio)
    duct_width_m = duct_height_m * aspect_ratio
    estimated_load_kw = body.floor_area * (0.12 if body.system_type == "hvac" else 0.08)
    pipe_diameter_mm = math.sqrt((4 * (body.water_flow / 1000)) / math.pi / 1.5) * 1000

    calculations = {
        "airflow_m3h": body.airflow,
        "airflow_m3s": round(airflow_m3s, 4),
        "duct_area_m2": round(duct_area, 4),
        "recommended_duct_width_mm": round(duct_width_m * 1000),
        "recommended_duct_height_mm": round(duct_height_m * 1000),
        "estimated_load_kw": round(estimated_load_kw, 2),
        "water_flow_lps": body.water_flow,
        "recommended_pipe_diameter_mm": round(pipe_diameter_mm),
        "assumptions": [
            "ابعاد کانال با نسبت تقریبی ۱ به ۱.۵ محاسبه شده است",
            "بار سرمایشی برآورد اولیه است و جایگزین محاسبات نهایی مهندس محاسب نیست",
        ],
    }

    output_dir = job_dir / "outputs"
    output_dir.mkdir()
    obj_name, dxf_name, report_name = "coordination-model.obj", "mechanical-plan.dxf", "engineering-calculations.json"
    (output_dir / obj_name).write_text(
        _make_obj(duct_width_m * 1000, duct_height_m * 1000, max(5000, duct_width_m * 10000)),
        encoding="utf-8",
    )
    (output_dir / dxf_name).write_text(
        _make_dxf(duct_width_m * 1000, duct_height_m * 1000, max(5000, duct_width_m * 10000)),
        encoding="utf-8",
    )
    report = {
        "platform": "ARYAN Engineering",
        "report_type": "Preliminary mechanical design calculation",
        "project_name": body.project_name,
        "source_file": filename,
        "system_type": body.system_type,
        "calculations": calculations,
        "notice": "این گزارش خروجی اولیه برای بررسی و هماهنگی است و باید توسط مهندس ذی‌صلاح بازبینی و تأیید شود.",
    }
    (output_dir / report_name).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    outputs = {
        "model_3d": {"name": obj_name, "kind": "OBJ", "url": f"/engineering/jobs/{job_id}/outputs/model_3d"},
        "plan_2d": {"name": dxf_name, "kind": "DXF", "url": f"/engineering/jobs/{job_id}/outputs/plan_2d"},
        "calculations": {"name": report_name, "kind": "JSON", "url": f"/engineering/jobs/{job_id}/outputs/calculations"},
    }
    job = EngineeringJob(
        id=job_id,
        user_id=current_user.id,
        project_name=body.project_name.strip(),
        original_filename=filename,
        system_type=body.system_type,
        status="completed",
        input_data={
            "model_size": body.model_size,
            "floor_area": body.floor_area,
            "airflow": body.airflow,
            "duct_velocity": body.duct_velocity,
            "water_flow": body.water_flow,
            "calculations": calculations,
        },
        outputs=outputs,
        source_path=str(source_path),
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return _serialize_job(job)


@router.get("/jobs")
async def list_engineering_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    jobs = db.query(EngineeringJob).filter(EngineeringJob.user_id == current_user.id).order_by(EngineeringJob.created_at.desc()).limit(20).all()
    return [_serialize_job(job) for job in jobs]


@router.get("/jobs/{job_id}/outputs/{output_kind}")
async def download_engineering_output(
    job_id: str,
    output_kind: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    from fastapi.responses import FileResponse

    job = db.query(EngineeringJob).filter(
        EngineeringJob.id == job_id,
        EngineeringJob.user_id == current_user.id,
    ).first()
    if not job or output_kind not in job.outputs:
        raise HTTPException(status_code=404, detail="خروجی یافت نشد")

    file_path = STORAGE_ROOT / job_id / "outputs" / job.outputs[output_kind]["name"]
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="فایل خروجی روی سرور موجود نیست")
    return FileResponse(file_path, filename=file_path.name)