# """
# AutoForge-SDV Backend
# A Self-Verifying GenAI Software Factory for Software Defined Vehicles
# FastAPI Application Entry Point
# """
# import asyncio
# import random
# from contextlib import asynccontextmanager
# from typing import Optional

# from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from sqlalchemy.ext.asyncio import AsyncSession

# from database import init_db, get_db
# from models import Requirement, Service, Version, Test
# from ai_engine import refine_requirement, generate_requirement_id
# from generator import generate_service, generate_test, generate_architecture_graph
# from test_runner import run_with_retry
# from compliance import check_compliance
# from telemetry import telemetry_broadcaster, inject_fault, clear_fault, generate_telemetry_frame
# from ota_engine import deploy_update, get_ota_history, get_current_version


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     await init_db()
#     yield


# app = FastAPI(
#     title="AutoForge-SDV API",
#     description="GenAI Software Factory for Software Defined Vehicles",
#     version="1.0.0",
#     lifespan=lifespan,
# )

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


# # ── Request/Response Models ──────────────────────────────────────────────────

# class GenerateRequest(BaseModel):
#     requirement: str
#     deterministic: bool = False


# class OTARequest(BaseModel):
#     new_threshold: float
#     service_name: str = "BatteryMonitoringService"


# class FaultRequest(BaseModel):
#     active: bool


# # ── Endpoints ────────────────────────────────────────────────────────────────

# @app.get("/")
# async def root():
#     return {"service": "AutoForge-SDV", "status": "operational", "version": "1.0.0"}


# @app.get("/health")
# async def health():
#     return {"status": "healthy", "version": get_current_version()}


# @app.post("/generate")
# async def generate_artifacts(req: GenerateRequest, db: AsyncSession = Depends(get_db)):
#     """Main generation pipeline: requirement → architecture → code → tests → verify."""

#     # Step 1: Process requirement
#     req_id = generate_requirement_id(req.requirement, req.deterministic)
#     refined = refine_requirement(req.requirement, req.deterministic)

#     # Step 2: Store requirement
#     db_req = Requirement(
#         requirement_id=req_id,
#         original_text=req.requirement,
#         refined_text=refined["refined_requirement"],
#         safety_level=refined["safety_level"],
#         confidence_score=refined["confidence_score"],
#     )
#     db.add(db_req)

#     # Step 3: Generate architecture graph
#     graph = generate_architecture_graph(refined["services"])

#     # Step 4: Generate code & tests for each service
#     generated_services = []
#     for svc_name in refined["services"]:
#         code = generate_service(svc_name, refined["threshold"], req.deterministic)
#         test = generate_test(svc_name, refined["threshold"], req.deterministic)

#         # Store service
#         db_svc = Service(
#             name=svc_name,
#             linked_requirement=req_id,
#             description=f"Auto-generated service for {req_id}",
#         )
#         db.add(db_svc)
#         generated_services.append({"name": svc_name, "code_length": len(code)})

#     # Step 5: Run verification with retry
#     primary_service = refined["services"][0]
#     test_result = run_with_retry(primary_service, max_retries=2)

#     # Step 6: Compliance check
#     compliance = check_compliance(primary_service)

#     # Step 7: Store test result
#     db_test = Test(
#         requirement_id=req_id,
#         coverage=test_result["coverage"],
#         status=test_result["status"],
#         retries=test_result["retries_used"],
#     )
#     db.add(db_test)

#     # Step 8: Store version
#     db_version = Version(
#         version_number=get_current_version(),
#         threshold=refined["threshold"],
#     )
#     db.add(db_version)

#     await db.commit()

#     return {
#         "requirement_id": req_id,
#         "refined_requirement": refined["refined_requirement"],
#         "services": refined["services"],
#         "safety_level": refined["safety_level"],
#         "confidence_score": refined["confidence_score"],
#         "threshold": refined["threshold"],
#         "graph": graph,
#         "generated_services": generated_services,
#         "verification": {
#             "test_status": test_result["status"],
#             "coverage": test_result["coverage"],
#             "retries_used": test_result["retries_used"],
#             "passed": test_result["passed"],
#             "failed": test_result["failed"],
#             "logs": test_result["logs"],
#         },
#         "compliance": compliance,
#         "traceability": {
#             "requirement_id": req_id,
#             "services_count": len(refined["services"]),
#             "tests_count": len(refined["services"]),
#             "coverage": test_result["coverage"],
#         },
#         "version": get_current_version(),
#     }


# @app.post("/ota")
# async def ota_update(req: OTARequest):
#     """Deploy an OTA update with new threshold."""
#     result = deploy_update(req.service_name, req.new_threshold)

#     if result["status"] == "SUCCESS":
#         # Run regression tests
#         from test_runner import run_tests
#         test_result = run_tests(req.service_name)
#         result["regression_tests"] = {
#             "status": test_result["status"],
#             "coverage": test_result["coverage"],
#         }

#     return result


# @app.get("/ota/history")
# async def ota_history():
#     return {"history": get_ota_history()}


# @app.post("/fault")
# async def fault_injection(req: FaultRequest):
#     """Inject or clear a simulated fault."""
#     if req.active:
#         inject_fault()
#         return {"status": "fault_injected", "message": "Battery temperature fault activated"}
#     else:
#         clear_fault()
#         return {"status": "fault_cleared", "message": "All faults cleared"}


# @app.get("/telemetry/snapshot")
# async def telemetry_snapshot():
#     """Get a single telemetry snapshot."""
#     return generate_telemetry_frame()


# @app.get("/requirements")
# async def list_requirements(db: AsyncSession = Depends(get_db)):
#     from sqlalchemy import select
#     result = await db.execute(select(Requirement).order_by(Requirement.created_at.desc()).limit(20))
#     reqs = result.scalars().all()
#     return {"requirements": [
#         {
#             "id": r.requirement_id,
#             "original": r.original_text,
#             "refined": r.refined_text,
#             "safety_level": r.safety_level,
#             "confidence": r.confidence_score,
#             "created_at": str(r.created_at),
#         }
#         for r in reqs
#     ]}


# @app.websocket("/ws/telemetry")
# async def websocket_telemetry(websocket: WebSocket):
#     """WebSocket endpoint for live telemetry streaming."""
#     await websocket.accept()
#     await telemetry_broadcaster(websocket)



"""
AutoForge-SDV Backend
A Self-Verifying GenAI Software Factory for Software Defined Vehicles
FastAPI Application Entry Point
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.future import select
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from database import init_db, get_db
from models import Requirement, Service, Version, Test
from ai_engine import refine_requirement, generate_requirement_id
from generator import generate_service, generate_test, generate_architecture_graph
from test_runner import run_with_retry
from compliance import check_compliance
from telemetry import telemetry_broadcaster, inject_fault, clear_fault, generate_telemetry_frame, update_threshold as update_telemetry_threshold, get_threshold
from ota_engine import deploy_update, get_ota_history, get_current_version


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="AutoForge-SDV API",
    description="GenAI Software Factory for Software Defined Vehicles",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request/Response Models ──────────────────────────────────────────────────

class GenerateRequest(BaseModel):
    requirement: str
    deterministic: bool = False


class OTARequest(BaseModel):
    new_threshold: float
    service_name: str = "BatteryMonitoringService"


class FaultRequest(BaseModel):
    active: bool


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"service": "AutoForge-SDV", "status": "operational", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy", "version": get_current_version()}


@app.post("/generate")
async def generate_artifacts(req: GenerateRequest, db: AsyncSession = Depends(get_db)):
    """Main generation pipeline: requirement → architecture → code → tests → verify."""

    try:
        # Step 1: Process requirement
        req_id = generate_requirement_id(req.requirement, req.deterministic)
        refined = refine_requirement(req.requirement, req.deterministic)

        # Step 2: Store requirement (upsert — deterministic mode reuses the same ID)
        existing = (await db.execute(select(Requirement).where(Requirement.requirement_id == req_id))).scalar_one_or_none()
        if existing:
            existing.original_text = req.requirement
            existing.refined_text = refined["refined_requirement"]
            existing.safety_level = refined["safety_level"]
            existing.confidence_score = refined["confidence_score"]
        else:
            db.add(Requirement(
                requirement_id=req_id,
                original_text=req.requirement,
                refined_text=refined["refined_requirement"],
                safety_level=refined["safety_level"],
                confidence_score=refined["confidence_score"],
            ))

        # Step 3: Generate architecture graph
        graph = generate_architecture_graph(refined["services"])

        # Step 4: Generate code & tests for each service — capture the actual code strings
        generated_services = []
        for svc_name in refined["services"]:
            code = generate_service(svc_name, refined["threshold"], req.deterministic)
            test_code = generate_test(svc_name, refined["threshold"], req.deterministic)

            db_svc = Service(
                name=svc_name,
                linked_requirement=req_id,
                description=f"Auto-generated service for {req_id}",
            )
            db.add(db_svc)

            generated_services.append({
                "name": svc_name,
                "code": code,
                "test_code": test_code,
                "code_length": len(code),
            })

        # Step 5: Run verification with retry on first service
        primary_service = refined["services"][0]
        test_result = run_with_retry(primary_service, max_retries=2)

        # Step 6: Compliance check
        compliance = check_compliance(primary_service)

        # Step 7: Store test result
        db_test = Test(
            requirement_id=req_id,
            coverage=test_result["coverage"],
            status=test_result["status"],
            retries=test_result["retries_used"],
        )
        db.add(db_test)

        # Step 8: Store version
        db_version = Version(
            version_number=get_current_version(),
            threshold=refined["threshold"],
        )
        db.add(db_version)

        await db.commit()

        return {
            "requirement_id": req_id,
            "refined_requirement": refined["refined_requirement"],
            "services": refined["services"],
            "safety_level": refined["safety_level"],
            "confidence_score": refined["confidence_score"],
            "threshold": refined["threshold"],
            "graph": graph,
            "generated_services": generated_services,
            "verification": {
                "test_status": test_result["status"],
                "coverage": test_result["coverage"],
                "retries_used": test_result["retries_used"],
                "passed": test_result["passed"],
                "failed": test_result["failed"],
                "logs": test_result["logs"],
            },
            "compliance": compliance,
            "traceability": {
                "requirement_id": req_id,
                "services_count": len(refined["services"]),
                "tests_count": len(refined["services"]),
                "coverage": test_result["coverage"],
            },
            "version": get_current_version(),
        }

    except Exception as e:
        await db.rollback()
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ota")
async def ota_update(req: OTARequest):
    """Deploy an OTA update with new threshold."""
    result = deploy_update(req.service_name, req.new_threshold)
    if result["status"] == "SUCCESS":
        # Update the live telemetry threshold so alerts use new value
        update_telemetry_threshold(req.new_threshold)
        result["telemetry_threshold_updated"] = True
        # Run regression tests
        from test_runner import run_tests
        test_result = run_tests(req.service_name)
        result["regression_tests"] = {
            "status": test_result["status"],
            "coverage": test_result["coverage"],
            "passed": test_result.get("passed", 0),
            "failed": test_result.get("failed", 0),
            "logs": test_result.get("logs", "")[:2000],
        }
    return result


@app.get("/ota/history")
async def ota_history():
    return {"history": get_ota_history()}


@app.post("/fault")
async def fault_injection(req: FaultRequest):
    if req.active:
        inject_fault()
        return {"status": "fault_injected", "message": "Battery temperature fault activated"}
    else:
        clear_fault()
        return {"status": "fault_cleared", "message": "All faults cleared"}


@app.get("/telemetry/snapshot")
async def telemetry_snapshot():
    frame = generate_telemetry_frame()
    frame["alert_threshold"] = get_threshold()
    return frame


@app.get("/requirements")
async def list_requirements(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    result = await db.execute(select(Requirement).order_by(Requirement.created_at.desc()).limit(20))
    reqs = result.scalars().all()
    return {"requirements": [
        {
            "id": r.requirement_id,
            "original": r.original_text,
            "refined": r.refined_text,
            "safety_level": r.safety_level,
            "confidence": r.confidence_score,
            "created_at": str(r.created_at),
        }
        for r in reqs
    ]}


@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    await websocket.accept()
    await telemetry_broadcaster(websocket)
