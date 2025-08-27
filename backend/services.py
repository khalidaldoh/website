# services.py
from database import Database
from models import ClassroomSyntheticData
from datetime import datetime, timedelta, date
from typing import List, Dict, Any

class AnalyticsService:
    def __init__(self, db: Database):
        self.db = db
    
    async def get_classroom_data(self, limit: int = 100) -> List[ClassroomSyntheticData]:
        """Get classroom synthetic data"""
        query = """
            SELECT * FROM classroom_synthetic_data_updated
            ORDER BY date DESC
            LIMIT $1
        """
        results = await self.db.execute_query(query, limit)
        return [ClassroomSyntheticData(**row) for row in results]

    # EDA ENDPOINTS MATCHING YOUR DATA STRUCTURE
    
    async def get_attention_vs_distraction_weekly(self) -> List[Dict[str, Any]]:
        """Get weekly attention vs distraction data"""
        query = """
            SELECT 
                EXTRACT(WEEK FROM date) as week,
                EXTRACT(YEAR FROM date) as year,
                AVG(avg_attention_rate) as avg_attention_rate,
                AVG(avg_distraction_rate) as avg_distraction_rate
            FROM classroom_synthetic_data_updated
            GROUP BY EXTRACT(WEEK FROM date), EXTRACT(YEAR FROM date)
            ORDER BY year, week
        """
        results = await self.db.execute_query(query)
        return [
            {
                "week": int(row["week"]),
                "year": int(row["year"]),
                "avg_attention_rate": float(row["avg_attention_rate"]),
                "avg_distraction_rate": float(row["avg_distraction_rate"])
            }
            for row in results
        ]
    
    async def get_attention_vs_distraction_daily(self, start_date: str = None, end_date: str = None) -> List[Dict[str, Any]]:
        """Get daily attention vs distraction data"""
        base_query = """
            SELECT 
                date,
                AVG(avg_attention_rate) as avg_attention_rate,
                AVG(avg_distraction_rate) as avg_distraction_rate
            FROM classroom_synthetic_data_updated
        """
        
        params = []
        where_conditions = []
        
        if start_date:
            where_conditions.append(f"date >= ${len(params) + 1}")
            params.append(start_date)
        
        if end_date:
            where_conditions.append(f"date <= ${len(params) + 1}")
            params.append(end_date)
        
        if where_conditions:
            base_query += " WHERE " + " AND ".join(where_conditions)
            
        base_query += " GROUP BY date ORDER BY date"
        
        results = await self.db.execute_query(base_query, *params)
        return [
            {
                "date": str(row["date"]),
                "avg_attention_rate": float(row["avg_attention_rate"]),
                "avg_distraction_rate": float(row["avg_distraction_rate"])
            }
            for row in results
        ]
    
    async def get_attention_vs_distraction_hourly(self, target_date: str = None) -> List[Dict[str, Any]]:
        """Get hourly attention vs distraction data"""
        if target_date:
            query = """
                SELECT 
                    EXTRACT(HOUR FROM start_time::time) as hour,
                    AVG(avg_attention_rate) as avg_attention_rate,
                    AVG(avg_distraction_rate) as avg_distraction_rate
                FROM classroom_synthetic_data_updated
                WHERE date = $1
                GROUP BY EXTRACT(HOUR FROM start_time::time)
                ORDER BY hour
            """
            results = await self.db.execute_query(query, target_date)
        else:
            query = """
                SELECT 
                    EXTRACT(HOUR FROM start_time::time) as hour,
                    AVG(avg_attention_rate) as avg_attention_rate,
                    AVG(avg_distraction_rate) as avg_distraction_rate
                FROM classroom_synthetic_data_updated
                GROUP BY EXTRACT(HOUR FROM start_time::time)
                ORDER BY hour
            """
            results = await self.db.execute_query(query)
        
        return [
            {
                "hour": int(row["hour"]),
                "avg_attention_rate": float(row["avg_attention_rate"]),
                "avg_distraction_rate": float(row["avg_distraction_rate"])
            }
            for row in results
        ]
    
    async def get_students_weekly(self) -> List[Dict[str, Any]]:
        """Get weekly max vs min students data"""
        query = """
            SELECT 
                EXTRACT(WEEK FROM date) as week,
                EXTRACT(YEAR FROM date) as year,
                AVG(max_students_no) as max_students_no,
                AVG(min_students_no) as min_students_no
            FROM classroom_synthetic_data_updated
            GROUP BY EXTRACT(WEEK FROM date), EXTRACT(YEAR FROM date)
            ORDER BY year, week
        """
        results = await self.db.execute_query(query)
        return [
            {
                "week": int(row["week"]),
                "year": int(row["year"]),
                "max_students_no": float(row["max_students_no"]),
                "min_students_no": float(row["min_students_no"])
            }
            for row in results
        ]
    
    async def get_students_daily(self, start_date: str = None, end_date: str = None) -> List[Dict[str, Any]]:
        """Get daily max vs min students data"""
        base_query = """
            SELECT 
                date,
                AVG(max_students_no) as max_students_no,
                AVG(min_students_no) as min_students_no
            FROM classroom_synthetic_data_updated
        """
        
        params = []
        where_conditions = []
        
        if start_date:
            where_conditions.append(f"date >= ${len(params) + 1}")
            params.append(start_date)
        
        if end_date:
            where_conditions.append(f"date <= ${len(params) + 1}")
            params.append(end_date)
        
        if where_conditions:
            base_query += " WHERE " + " AND ".join(where_conditions)
            
        base_query += " GROUP BY date ORDER BY date"
        
        results = await self.db.execute_query(base_query, *params)
        return [
            {
                "date": str(row["date"]),
                "max_students_no": float(row["max_students_no"]),
                "min_students_no": float(row["min_students_no"])
            }
            for row in results
        ]
    
    async def get_students_hourly(self, target_date: str = None) -> List[Dict[str, Any]]:
        """Get hourly max vs min students data"""
        if target_date:
            query = """
                SELECT 
                    EXTRACT(HOUR FROM start_time::time) as hour,
                    AVG(max_students_no) as max_students_no,
                    AVG(min_students_no) as min_students_no
                FROM classroom_synthetic_data_updated
                WHERE date = $1
                GROUP BY EXTRACT(HOUR FROM start_time::time)
                ORDER BY hour
            """
            results = await self.db.execute_query(query, target_date)
        else:
            query = """
                SELECT 
                    EXTRACT(HOUR FROM start_time::time) as hour,
                    AVG(max_students_no) as max_students_no,
                    AVG(min_students_no) as min_students_no
                FROM classroom_synthetic_data_updated
                GROUP BY EXTRACT(HOUR FROM start_time::time)
                ORDER BY hour
            """
            results = await self.db.execute_query(query)
        
        return [
            {
                "hour": int(row["hour"]),
                "max_students_no": float(row["max_students_no"]),
                "min_students_no": float(row["min_students_no"])
            }
            for row in results
        ]
    
    async def get_dashboard_insights(self) -> Dict[str, Any]:
        """Get key insights for dashboard cards using classroom_synthetic_data_updated"""
        
        # Peak attention hour
        peak_hour_query = """
            SELECT 
                EXTRACT(HOUR FROM start_time::time) as hour,
                AVG(avg_attention_rate) as avg_attention
            FROM classroom_synthetic_data_updated
            GROUP BY EXTRACT(HOUR FROM start_time::time)
            ORDER BY avg_attention DESC
            LIMIT 1
        """
        peak_hour_result = await self.db.fetch_one(peak_hour_query)
        
        # Best day of week
        best_day_query = """
            SELECT 
                day_of_week,
                AVG(avg_attention_rate) as avg_attention
            FROM classroom_synthetic_data_updated
            GROUP BY day_of_week
            ORDER BY avg_attention DESC
            LIMIT 1
        """
        best_day_result = await self.db.fetch_one(best_day_query)
        
        # Student capacity trend (recent vs older data)
        capacity_trend_query = """
            WITH recent_data AS (
                SELECT AVG(max_students_no) as recent_capacity
                FROM classroom_synthetic_data_updated
                WHERE date >= CURRENT_DATE - INTERVAL '7 days'
            ),
            older_data AS (
                SELECT AVG(max_students_no) as older_capacity
                FROM classroom_synthetic_data_updated
                WHERE date < CURRENT_DATE - INTERVAL '7 days'
                AND date >= CURRENT_DATE - INTERVAL '14 days'
            )
            SELECT 
                COALESCE(r.recent_capacity, 0) as recent_capacity,
                COALESCE(o.older_capacity, 0) as older_capacity,
                CASE 
                    WHEN COALESCE(r.recent_capacity, 0) > COALESCE(o.older_capacity, 0) THEN 'increasing'
                    WHEN COALESCE(r.recent_capacity, 0) < COALESCE(o.older_capacity, 0) THEN 'decreasing'
                    ELSE 'stable'
                END as trend
            FROM recent_data r
            FULL OUTER JOIN older_data o ON true
        """
        capacity_trend_result = await self.db.fetch_one(capacity_trend_query)
        
        # Overall stats
        overall_stats_query = """
            SELECT 
                AVG(avg_attention_rate) as overall_attention,
                AVG(attendance_pct) as overall_attendance,
                COUNT(*) as total_sessions,
                SUM(students_enrolled) as total_students
            FROM classroom_synthetic_data_updated
        """
        overall_stats = await self.db.fetch_one(overall_stats_query)
        
        return {
            "peak_attention_hour": int(peak_hour_result['hour']) if peak_hour_result and peak_hour_result['hour'] else 9,
            "peak_attention_score": round(float(peak_hour_result['avg_attention']) if peak_hour_result and peak_hour_result['avg_attention'] else 0, 1),
            "best_day_of_week": best_day_result['day_of_week'] if best_day_result else "Monday",
            "best_day_attention": round(float(best_day_result['avg_attention']) if best_day_result and best_day_result['avg_attention'] else 0, 1),
            "capacity_trend": capacity_trend_result['trend'] if capacity_trend_result else "stable",
            "recent_capacity": round(float(capacity_trend_result['recent_capacity']) if capacity_trend_result and capacity_trend_result['recent_capacity'] else 0, 1),
            "older_capacity": round(float(capacity_trend_result['older_capacity']) if capacity_trend_result and capacity_trend_result['older_capacity'] else 0, 1),
            "overall_attention": round(float(overall_stats['overall_attention']) if overall_stats and overall_stats['overall_attention'] else 0, 1),
            "overall_attendance": round(float(overall_stats['overall_attendance']) if overall_stats and overall_stats['overall_attendance'] else 0, 1),
            "total_sessions": overall_stats['total_sessions'] if overall_stats else 0,
            "total_students": overall_stats['total_students'] if overall_stats else 0
        }
    
    async def get_student_capacity_trends(self) -> List[Dict[str, Any]]:
        """Get student capacity trends over time using classroom_synthetic_data_updated"""
        query = """
            SELECT 
                date,
                max_students_no,
                min_students_no,
                avg_students_no,
                students_enrolled
            FROM classroom_synthetic_data_updated
            ORDER BY date
        """
        results = await self.db.execute_query(query)
        return [
            {
                "date": str(row["date"]),
                "max_students_no": float(row["max_students_no"]),
                "min_students_no": float(row["min_students_no"]),
                "avg_students_no": float(row["avg_students_no"]),
                "students_enrolled": int(row["students_enrolled"])
            }
            for row in results
        ]