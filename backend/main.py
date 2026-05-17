import asyncio
import httpx
import uuid
import os
import logging
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

app = FastAPI(title="OmniSales API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Supabase ─────────────────────────────────────────────────────────────────

SUPABASE_URL = "https://duqbdlqoktefsbmvnonh.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR1cWJkbHFva3RlZnNibXZub25oIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODkzODA4NiwiZXhwIjoyMDk0NTE0MDg2fQ.-ESbPxkF8JowaNO0YJ8OY34TAuTjJOrC821LV_uQgME"
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ─── Supervity ────────────────────────────────────────────────────────────────

SUPERVITY_URL = "https://auto-workflow-api.supervity.ai/api/v1/workflow-runs/execute/stream"
SUPERVITY_TOKEN = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJCOVg3RVFFWE8td25ucjBJd3Vjbm5vQWlVcWdDM1JpNzh2aGMxMG9xTmJnIn0.eyJleHAiOjE3ODY2MzM4MzYsImlhdCI6MTc3ODg1NzgzNiwianRpIjoiNjlhNTRiMjAtODU0Yy00ZGZmLTkwNmUtM2VmNmEzMDBlNzJmIiwiaXNzIjoiaHR0cHM6Ly9hdXRvLXNzby5zdXBlcnZpdHkuYWkvYXV0aC9yZWFsbXMvdGVjaGZvcmNlIiwiYXVkIjoiYWNjb3VudCIsInN1YiI6ImI0NTZjOTdkLTExY2EtNDJjYy04ZmU5LTBmZjg3MjEzNTFlOSIsInR5cCI6IkJlYXJlciIsImF6cCI6ImJvdC1tYWtlciIsInNpZCI6ImM2ZWExZjFiLTRlOWEtNDFjOC04N2EyLTM3YTBkNWEwODA3YyIsImFsbG93ZWQtb3JpZ2lucyI6WyJodHRwczovL2F1dG8uc3VwZXJ2aXR5LmFpIiwiKiJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsiZGVmYXVsdC1yb2xlcy10ZWNoZm9yY2UiLCJvZmZsaW5lX2FjY2VzcyIsInVtYV9hdXRob3JpemF0aW9uIl19LCJyZXNvdXJjZV9hY2Nlc3MiOnsiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsIm1hbmFnZS1hY2NvdW50LWxpbmtzIiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJvcGVuaWQgcHJvZmlsZSBlbWFpbCIsImVtYWlsX3ZlcmlmaWVkIjpmYWxzZSwibmFtZSI6IkFuaXJiYWFuIEdoYXRhayIsInByZWZlcnJlZF91c2VybmFtZSI6ImFuaXJiYWFuZ2hhdGFrMi5hZ0BnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiQW5pcmJhYW4iLCJmYW1pbHlfbmFtZSI6IkdoYXRhayIsImVtYWlsIjoiYW5pcmJhYW5naGF0YWsyLmFnQGdtYWlsLmNvbSJ9.no8z3W9_EKFhcFh6Yl5S1ZOgNgTrs_EGv0ByeYeH2KeHf1t8gEdVEWNkeXt9AOhwxtTSj0TIGRclzNE3IqTutXOlga9OimDzkcO_9aol_nyJRn8NK7LHeUv8misbBzgP-kyj5bsVFpWsdWa-jg6VixcbOe2CKo7qXtpj8yvm9iedc_GFwRtLVcj_ww-RWtyvKVSb8gb_92k9t9ncJPhw0S3laWyJLjylYpjWQfXQYPahjiF2rGdSPI8sv7NzQdHHse8loD-ZXvDtxYHY9x-lXUwgf7KurXddzceQEPKLO31OJFMaYZSh7_uj19fJ1a6EO4e5uNQuU6xR0sYrY9VYDg"

HEADERS = {
    "Authorization": f"Bearer {SUPERVITY_TOKEN}",
    "x-source": "v1"
}

# Workflow IDs
OP1 = "019e31db-8d8f-7000-9cf5-06ceace52271"
OP2 = "019e32cd-b934-7000-967d-fe53ef94670b"
OP3 = "019e320a-f9a4-7000-9bcf-79e71a360bc7"
OP4 = "019e3232-56ec-7000-ab9e-f6944202ccec"
OP5 = "019e3244-7577-7000-a242-5dc1d8b0ae04"

# ─── Supervity caller ─────────────────────────────────────────────────────────

async def call_agent(workflow_id: str, inputs: dict):
    log.info(f"[Orchestrator] Calling {workflow_id} inputs={list(inputs.keys())}")
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            data = {"workflowId": workflow_id}
            for k, v in inputs.items():
                data[f"inputs[{k}]"] = str(v) if v is not None else ""
            resp = await client.post(SUPERVITY_URL, headers=HEADERS, data=data)
            log.info(f"[Orchestrator] Agent response: {resp.status_code}")
            return resp.status_code in [200, 201, 202]
    except Exception as e:
        log.error(f"[Orchestrator] Agent call failed: {e}")
        return False

# ─── Supabase poller ──────────────────────────────────────────────────────────

async def wait_for_status(session_id: str, expected: list, timeout: int = 180):
    log.info(f"[Orchestrator] Waiting for {expected} on {session_id}")
    start = asyncio.get_event_loop().time()
    while True:
        try:
            result = supabase.table("deals").select("pipeline_status").eq("id", session_id).execute()
            if result.data:
                status = result.data[0].get("pipeline_status", "")
                if status in expected:
                    log.info(f"[Orchestrator] Got status: {status}")
                    return status
        except Exception as e:
            log.error(f"[Orchestrator] Poll error: {e}")
        elapsed = asyncio.get_event_loop().time() - start
        if elapsed > timeout:
            log.error(f"[Orchestrator] Timeout on {session_id}")
            return "timeout"
        await asyncio.sleep(5)

def read_deal(session_id: str) -> dict:
    try:
        result = supabase.table("deals").select("*").eq("id", session_id).execute()
        return result.data[0] if result.data else {}
    except:
        return {}

# ─── Pipelines ────────────────────────────────────────────────────────────────

async def run_new_lead_pipeline(payload: dict):
    session_id = payload["session_id"]
    log.info(f"[Orchestrator] Starting new_lead pipeline {session_id}")

    await call_agent(OP1, {
        "session_id": session_id,
        "first_name": payload.get("first_name", ""),
        "last_name": payload.get("last_name", ""),
        "email": payload.get("email", ""),
        "company_name": payload.get("company_name", ""),
        "job_title": payload.get("job_title", ""),
        "budget_range": payload.get("budget_range", ""),
        "message": payload.get("message", "")
    })

    status = await wait_for_status(session_id, ["lead_capture_complete", "lead_rejected"])
    if status in ["lead_rejected", "timeout"]:
        log.info(f"[Orchestrator] Stopped after Op1: {status}")
        return

    deal = read_deal(session_id)
    await call_agent(OP2, {
        "session_id": session_id,
        "company_name": deal.get("company_name", ""),
        "email": deal.get("email", ""),
        "budget_range": deal.get("budget_range", "")
    })

    status = await wait_for_status(session_id, ["intelligence_complete", "policy7_halted"])
    if status in ["policy7_halted", "timeout"]:
        log.info(f"[Orchestrator] Stopped after Op2: {status}")
        return

    deal = read_deal(session_id)
    await call_agent(OP3, {
        "session_id": session_id,
        "company_name": deal.get("company_name", ""),
        "first_name": deal.get("first_name", ""),
        "job_title": deal.get("job_title", "")
    })

    await wait_for_status(session_id, ["outreach_complete", "outreach_flagged"])
    await call_agent(OP5, {"session_id": session_id})
    log.info(f"[Orchestrator] new_lead pipeline complete {session_id}")

async def run_meeting_pipeline(payload: dict):
    session_id = payload["session_id"]
    log.info(f"[Orchestrator] Starting meeting pipeline {session_id}")

    await call_agent(OP4, {
        "session_id": session_id,
        "company_name": payload.get("company_name", "")
    })

    status = await wait_for_status(session_id, ["meeting_complete", "no_recording_found"])
    if status == "no_recording_found":
        return

    await call_agent(OP5, {"session_id": session_id})
    log.info(f"[Orchestrator] Meeting pipeline complete {session_id}")

# ─── API Routes ───────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "OmniSales API running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/trigger")
async def trigger(payload: dict, background_tasks: BackgroundTasks):
    session_id = payload.get("session_id", str(uuid.uuid4()))
    payload["session_id"] = session_id
    event_type = payload.get("event_type", "new_lead")

    if event_type == "new_lead":
        background_tasks.add_task(run_new_lead_pipeline, payload)
    elif event_type == "call_completed":
        background_tasks.add_task(run_meeting_pipeline, payload)

    return {"status": "accepted", "session_id": session_id}

@app.get("/api/dashboard")
def get_dashboard():
    metrics = supabase.table("pipeline_metrics").select("*").order("created_at", desc=True).limit(1).execute()
    deals = supabase.table("deals").select("*").order("created_at", desc=True).execute()
    workbench = supabase.table("workbench_items").select("*").eq("status", "pending").execute()
    audit = supabase.table("audit_log").select("*").order("created_at", desc=True).limit(20).execute()
    return {
        "metrics": metrics.data[0] if metrics.data else {},
        "deals": deals.data,
        "workbench_count": len(workbench.data),
        "recent_activity": audit.data
    }

@app.get("/api/deals")
def get_deals():
    result = supabase.table("deals").select("*").order("created_at", desc=True).execute()
    return result.data

@app.get("/api/workbench")
def get_workbench():
    result = supabase.table("workbench_items").select("*").eq("status", "pending").order("created_at", desc=True).execute()
    return result.data

@app.post("/api/workbench/{item_id}/resolve")
async def resolve_workbench(item_id: str, payload: dict, background_tasks: BackgroundTasks):
    supabase.table("workbench_items").update({
        "status": "resolved",
        "resolution": payload.get("resolution", ""),
        "assigned_to": payload.get("assigned_to", "")
    }).eq("id", item_id).execute()

    if payload.get("resume_pipeline") and payload.get("session_id"):
        deal = read_deal(payload["session_id"])
        supabase.table("deals").update({
            "pipeline_status": "intelligence_complete"
        }).eq("id", payload["session_id"]).execute()
        background_tasks.add_task(run_new_lead_pipeline, {
            **deal,
            "session_id": payload["session_id"],
            "event_type": "new_lead"
        })

    return {"status": "resolved"}

@app.get("/api/audit")
def get_audit():
    result = supabase.table("audit_log").select("*").order("created_at", desc=True).limit(100).execute()
    return result.data

@app.get("/api/metrics")
def get_metrics():
    result = supabase.table("pipeline_metrics").select("*").order("created_at", desc=True).limit(1).execute()
    return result.data[0] if result.data else {}

@app.post("/api/webhook/google-form")
async def google_form_webhook(payload: dict, background_tasks: BackgroundTasks):
    session_id = str(uuid.uuid4())
    background_tasks.add_task(run_new_lead_pipeline, {
        "session_id": session_id,
        "event_type": "new_lead",
        "first_name": payload.get("First Name", ""),
        "last_name": payload.get("Last Name", ""),
        "email": payload.get("Work Email", "") or payload.get("emailUser", ""),
        "company_name": payload.get("Company Name", ""),
        "job_title": payload.get("Job Title", ""),
        "budget_range": payload.get("Budget Range", ""),
        "message": payload.get("Message", "")
    })
    return {"status": "received", "session_id": session_id}


@app.post("/api/webhook/gcs-upload")
async def gcs_webhook(payload: dict, background_tasks: BackgroundTasks):
    session_id = payload.get("session_id", str(uuid.uuid4()))
    background_tasks.add_task(run_meeting_pipeline, {
        "session_id": session_id,
        "event_type": "call_completed",
        "company_name": payload.get("company_name", "")
    })
    return {"status": "received", "session_id": session_id}


@app.post("/api/deals/{deal_id}/close")
def close_deal(deal_id: str, payload: dict):
    outcome = payload.get("outcome", "closed_won")
    supabase.table("deals").update({
        "deal_stage": outcome,
        "pipeline_status": outcome
    }).eq("id", deal_id).execute()
    supabase.table("audit_log").insert({
        "session_id": deal_id,
        "agent_name": "Human",
        "action": f"deal_{outcome}",
        "status": "success",
        "company_name": payload.get("company_name", ""),
        "details": f"Deal manually marked as {outcome}"
    }).execute()
    return {"status": "updated", "outcome": outcome}

@app.get("/api/insights")
def get_insights():
    deals = supabase.table("deals").select("*").execute().data or []
    audit = supabase.table("audit_log").select("*").execute().data or []
    workbench = supabase.table("workbench_items").select("*").execute().data or []

    total = len(deals)
    qualified = len([d for d in deals if d.get("deal_stage") in ["ai_qualified","outreach_sent","outreach_complete","meeting_completed","closed_won"]])
    closed_won = len([d for d in deals if d.get("deal_stage") == "closed_won"])
    escalated = len([d for d in deals if d.get("deal_stage") in ["escalated","policy7_halted"]])
    rejected = len([d for d in deals if d.get("deal_stage") == "lead_rejected"])
    pending_workbench = len([w for w in workbench if w.get("status") == "pending"])
    avg_score = round(sum(d.get("ai_lead_score",0) or 0 for d in deals) / total) if total > 0 else 0
    conversion_rate = round(qualified / total * 100) if total > 0 else 0
    policy7_count = len([a for a in audit if a.get("action") == "policy7_triggered"])
    total_pipeline = sum(d.get("estimated_arr",0) or 0 for d in deals)
    avg_arr = round(total_pipeline / total) if total > 0 else 0
    negative_sentiment = len([w for w in workbench if w.get("exception_type") == "negative_meeting_sentiment"])
    agent_actions = len(audit)
    success_actions = len([a for a in audit if a.get("status") == "success"])
    agent_success_rate = round(success_actions / agent_actions * 100) if agent_actions > 0 else 0

    insights = []

    if policy7_count > 0:
        insights.append({
            "type": "warning",
            "title": f"Policy 7 triggered {policy7_count} time{'s' if policy7_count > 1 else ''} today",
            "confidence": 96,
            "category": "Pattern",
            "desc": f"{policy7_count} enterprise lead{'s' if policy7_count > 1 else ''} exceeded the ₹40L ARR threshold and were automatically escalated. {pending_workbench} item{'s are' if pending_workbench > 1 else ' is'} awaiting AE assignment in the Workbench.",
            "tags": [f"policy_7_triggers: {policy7_count}", f"pending_ae_assignment: {pending_workbench}"],
            "action": "Review Workbench",
            "impact": "high"
        })

    if conversion_rate > 0:
        insights.append({
            "type": "info",
            "title": f"Pipeline conversion rate is {conversion_rate}%",
            "confidence": 91,
            "category": "Metric",
            "desc": f"Out of {total} leads captured, {qualified} have been qualified by the AI. {'Above average — pipeline quality is strong.' if conversion_rate >= 60 else 'Room to improve — consider tightening ICP criteria.' if conversion_rate >= 40 else 'Low conversion — review lead sources and scoring thresholds.'}",
            "tags": [f"total_leads: {total}", f"qualified: {qualified}", f"conversion_rate: {conversion_rate}%"],
            "action": "View Pipeline",
            "impact": "medium"
        })

    if avg_score > 0:
        insights.append({
            "type": "info" if avg_score >= 65 else "warning",
            "title": f"Average lead score is {avg_score}/100",
            "confidence": 88,
            "category": "Quality",
            "desc": f"{'Strong pipeline quality. Leads are well-matched to ICP criteria.' if avg_score >= 70 else 'Mixed pipeline quality. Some leads may not meet ICP criteria.' if avg_score >= 50 else 'Low average score. Consider reviewing lead sources.'} Average estimated ARR per deal is {formatArr(avg_arr)}.",
            "tags": [f"avg_score: {avg_score}", f"avg_arr: {formatArr(avg_arr)}"],
            "action": "Adjust Scoring Policy",
            "impact": "medium"
        })

    if negative_sentiment > 0:
        insights.append({
            "type": "warning",
            "title": f"{negative_sentiment} deal{'s' if negative_sentiment > 1 else ''} flagged for negative sentiment",
            "confidence": 84,
            "category": "Risk",
            "desc": f"The Meeting Intelligence Agent detected highly negative sentiment in {negative_sentiment} call{'s' if negative_sentiment > 1 else ''}. These deals are paused pending human review. Early intervention increases recovery rate by ~40%.",
            "tags": [f"flagged_deals: {negative_sentiment}", "sentiment_score: < 0.4"],
            "action": "Review Flagged Calls",
            "impact": "high"
        })

    if escalated > 0:
        insights.append({
            "type": "warning",
            "title": f"{escalated} enterprise deal{'s' if escalated > 1 else ''} awaiting AE assignment",
            "confidence": 99,
            "category": "Action Required",
            "desc": f"{escalated} high-value deal{'s' if escalated > 1 else ''} {'have' if escalated > 1 else 'has'} been halted by Policy 7. No outreach will proceed until an Account Executive is manually assigned. Total value at risk: {formatArr(sum(d.get('estimated_arr',0) or 0 for d in deals if d.get('deal_stage') in ['escalated','policy7_halted']))}.",
            "tags": [f"escalated_deals: {escalated}", "automation: halted"],
            "action": "Assign AE in Workbench",
            "impact": "critical"
        })

    if agent_success_rate > 0:
        insights.append({
            "type": "info",
            "title": f"AI agents running at {agent_success_rate}% success rate",
            "confidence": 99,
            "category": "System Health",
            "desc": f"All 5 Supervity operators have completed {agent_actions} total actions with {success_actions} successful executions. {'System is performing optimally.' if agent_success_rate >= 90 else 'Some agent failures detected — review audit log.' if agent_success_rate >= 70 else 'High failure rate — check agent configurations.'}",
            "tags": [f"total_actions: {agent_actions}", f"success_rate: {agent_success_rate}%"],
            "action": "View Audit Log",
            "impact": "low"
        })

    if closed_won > 0:
        insights.append({
            "type": "info",
            "title": f"{closed_won} deal{'s' if closed_won > 1 else ''} closed won",
            "confidence": 99,
            "category": "Win",
            "desc": f"Congratulations — {closed_won} deal{'s have' if closed_won > 1 else ' has'} been marked Closed Won. Total revenue captured: {formatArr(sum(d.get('estimated_arr',0) or 0 for d in deals if d.get('deal_stage') == 'closed_won'))}.",
            "tags": [f"closed_won: {closed_won}", f"total_revenue: {formatArr(sum(d.get('estimated_arr',0) or 0 for d in deals if d.get('deal_stage') == 'closed_won'))}"],
            "action": "View Closed Deals",
            "impact": "positive"
        })

    if rejected > 0:
        insights.append({
            "type": "info",
            "title": f"{rejected} lead{'s' if rejected > 1 else ''} rejected by Policy 1",
            "confidence": 99,
            "category": "Data Quality",
            "desc": f"Policy 1 blocked {rejected} lead submission{'s' if rejected > 1 else ''} due to unverifiable identity — personal email domain with no company name. This prevented dirty data from entering the pipeline.",
            "tags": [f"rejected: {rejected}", "policy: CRM Data Integrity"],
            "action": "Review Policy 1",
            "impact": "low"
        })

    return {
        "insights": insights,
        "summary": {
            "critical": len([i for i in insights if i.get("impact") == "critical"]),
            "warnings": len([i for i in insights if i.get("type") == "warning"]),
            "recommendations": len([i for i in insights if i.get("type") == "info"]),
            "total": len(insights)
        }
    }

def formatArr(v):
    if not v: return "₹0"
    if v >= 10000000: return f"₹{v/10000000:.1f}Cr"
    if v >= 100000: return f"₹{v/100000:.1f}L"
    return f"₹{v/1000:.0f}K"