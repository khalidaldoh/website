# main.py
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from typing import Optional

from database import Database
from models import ClassroomSyntheticData
from services import AnalyticsService

load_dotenv()

db = Database()

@asynccontextmanager
async def lifespan(app: FastAPI):
    await db.connect()
    yield
    await db.disconnect()

app = FastAPI(
    title="ClassSight Analytics API",
    description="API for classroom synthetic data",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analytics_service = AnalyticsService(db)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "ClassSight Analytics API is running"}

@app.get("/api/classroom-data", response_model=list[ClassroomSyntheticData])
async def get_classroom_data(limit: int = 100):
    try:
        data = await analytics_service.get_classroom_data(limit)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get classroom data: {str(e)}"
        )

# NEW EDA ENDPOINTS

@app.get("/api/attention-distraction/weekly")
async def get_attention_vs_distraction_weekly():
    """Get weekly attention vs distraction data"""
    try:
        data = await analytics_service.get_attention_vs_distraction_weekly()
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get weekly attention data: {str(e)}"
        )

@app.get("/api/attention-distraction/daily")
async def get_attention_vs_distraction_daily(
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)")
):
    """Get daily attention vs distraction data"""
    try:
        data = await analytics_service.get_attention_vs_distraction_daily(start_date, end_date)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get daily attention data: {str(e)}"
        )

@app.get("/api/attention-distraction/hourly")
async def get_attention_vs_distraction_hourly(
    date: Optional[str] = Query(None, description="Target date (YYYY-MM-DD)")
):
    """Get hourly attention vs distraction data"""
    try:
        data = await analytics_service.get_attention_vs_distraction_hourly(date)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get hourly attention data: {str(e)}"
        )

@app.get("/api/students/weekly")
async def get_students_weekly():
    """Get weekly max vs min students data"""
    try:
        data = await analytics_service.get_students_weekly()
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get weekly students data: {str(e)}"
        )

@app.get("/api/students/daily")
async def get_students_daily(
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)")
):
    """Get daily max vs min students data"""
    try:
        data = await analytics_service.get_students_daily(start_date, end_date)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get daily students data: {str(e)}"
        )

@app.get("/api/students/hourly")
async def get_students_hourly(
    date: Optional[str] = Query(None, description="Target date (YYYY-MM-DD)")
):
    """Get hourly max vs min students data"""
    try:
        data = await analytics_service.get_students_hourly(date)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get hourly students data: {str(e)}"
        )

@app.get("/api/dashboard-insights")
async def get_dashboard_insights():
    """Get key insights for dashboard cards"""
    try:
        data = await analytics_service.get_dashboard_insights()
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get dashboard insights: {str(e)}"
        )

@app.get("/api/student-capacity-trends")
async def get_student_capacity_trends():
    """Get student capacity trends over time"""
    try:
        data = await analytics_service.get_student_capacity_trends()
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get capacity trends: {str(e)}"
        )