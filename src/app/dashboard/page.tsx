"use client"
import React, { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import {
  Calendar,
  Clock,
  Users,
  TrendingUp,
  Brain,
  Eye,
  Filter,
} from "lucide-react"

const API_BASE_URL = "http://localhost:8000"

// --- helpers to make Recharts happy ---
const toNum = (v: any) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

const formatDateLabel = (v: any) => {
  const d = new Date(v)
  return isNaN(d.valueOf()) ? String(v ?? "") : d.toLocaleDateString()
}

interface InsightData {
  overall_attention: number
  total_sessions: number
  peak_attention_hour: number
  peak_attention_score: number
  best_day_of_week: string
  best_day_attention: number
  capacity_trend: string
  recent_capacity: number
  overall_attendance: number
}

interface AttentionData {
  hour?: number
  date?: string
  week?: number
  year?: number
  avg_attention_rate: number
  avg_distraction_rate: number
}

interface StudentData {
  hour?: number
  date?: string
  week?: number
  year?: number
  max_students_no: number
  min_students_no: number
}

interface CapacityTrendData {
  date: string
  max_students_no: number
  min_students_no: number
  avg_students_no: number
  students_enrolled: number
}

const sanitizeAttention = (arr: any[]): AttentionData[] =>
  (Array.isArray(arr) ? arr : [])
    .map((d) => ({
      hour: d?.hour,
      date: d?.date,
      week: d?.week,
      year: d?.year,
      avg_attention_rate: toNum(d?.avg_attention_rate) ?? 0,
      avg_distraction_rate: toNum(d?.avg_distraction_rate) ?? 0,
    }))
    .filter(
      (d) =>
        Number.isFinite(d.avg_attention_rate) &&
        Number.isFinite(d.avg_distraction_rate)
    )

const sanitizeStudents = (arr: any[]): StudentData[] =>
  (Array.isArray(arr) ? arr : [])
    .map((d) => ({
      hour: d?.hour,
      date: d?.date,
      week: d?.week,
      year: d?.year,
      max_students_no: toNum(d?.max_students_no) ?? 0,
      min_students_no: toNum(d?.min_students_no) ?? 0,
    }))
    .filter(
      (d) =>
        Number.isFinite(d.max_students_no) &&
        Number.isFinite(d.min_students_no)
    )

const sanitizeCapacity = (arr: any[]): CapacityTrendData[] =>
  (Array.isArray(arr) ? arr : [])
    .map((d) => ({
      date: d?.date ?? d?.day ?? d?.created_at ?? null,
      max_students_no: toNum(d?.max_students_no) ?? 0,
      min_students_no: toNum(d?.min_students_no) ?? 0,
      avg_students_no: toNum(d?.avg_students_no) ?? 0,
      students_enrolled: toNum(d?.students_enrolled) ?? 0,
    }))
    .filter((d) => d.date !== null)

type ViewMode = "hourly" | "daily" | "weekly"
type ChartType = "attention" | "students" | "capacity" | null

export default function DashboardPage() {
  // State for all data
  const [insights, setInsights] = useState<InsightData | null>(null)
  const [attentionWeekly, setAttentionWeekly] = useState<AttentionData[]>([])
  const [attentionDaily, setAttentionDaily] = useState<AttentionData[]>([])
  const [attentionHourly, setAttentionHourly] = useState<AttentionData[]>([])
  const [studentsWeekly, setStudentsWeekly] = useState<StudentData[]>([])
  const [studentsDaily, setStudentsDaily] = useState<StudentData[]>([])
  const [studentsHourly, setStudentsHourly] = useState<StudentData[]>([])
  const [capacityTrends, setCapacityTrends] = useState<CapacityTrendData[]>([])

  // UI State
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedChart, setExpandedChart] = useState<ChartType>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("hourly")
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  )

  // Enhanced fetch function with better error handling and debugging
  const fetchData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log("Fetching data from API...")
      
      const endpoints = [
        `${API_BASE_URL}/api/dashboard-insights`,
        `${API_BASE_URL}/api/attention-distraction/weekly`,
        `${API_BASE_URL}/api/attention-distraction/daily`,
        `${API_BASE_URL}/api/attention-distraction/hourly?date=${selectedDate}`,
        `${API_BASE_URL}/api/students/weekly`,
        `${API_BASE_URL}/api/students/daily`,
        `${API_BASE_URL}/api/students/hourly?date=${selectedDate}`,
        `${API_BASE_URL}/api/student-capacity-trends`,
      ]

      // Fetch each endpoint individually for better error tracking
      const responses = await Promise.allSettled(
        endpoints.map(async (url, index) => {
          console.log(`Fetching endpoint ${index}: ${url}`)
          const response = await fetch(url)
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText} for ${url}`)
          }
          const data = await response.json()
          console.log(`Endpoint ${index} response:`, data)
          return data
        })
      )

      // Process results and handle errors
      const results = responses.map((result, index) => {
        if (result.status === 'fulfilled') {
          return result.value
        } else {
          console.error(`Endpoint ${index} failed:`, result.reason)
          return null
        }
      })

      const [
        insightsRaw,
        attWRaw,
        attDRaw,
        attHRaw,
        stuWRaw,
        stuDRaw,
        stuHRaw,
        capRaw,
      ] = results

      // Handle insights data with more robust checking
      if (insightsRaw) {
        console.log("Raw insights data:", insightsRaw)
        
        let insightsData: InsightData | null = null
        
        if (Array.isArray(insightsRaw)) {
          insightsData = insightsRaw.length > 0 ? insightsRaw[0] : null
        } else if (typeof insightsRaw === 'object') {
          insightsData = insightsRaw as InsightData
        }
        
        // Validate the insights data structure
        if (insightsData && typeof insightsData === 'object') {
          // Ensure all numeric fields are properly converted
          const sanitizedInsights: InsightData = {
            overall_attention: Number(insightsData.overall_attention) || 0,
            total_sessions: Number(insightsData.total_sessions) || 0,
            peak_attention_hour: Number(insightsData.peak_attention_hour) || 9,
            peak_attention_score: Number(insightsData.peak_attention_score) || 0,
            best_day_of_week: String(insightsData.best_day_of_week) || "Monday",
            best_day_attention: Number(insightsData.best_day_attention) || 0,
            capacity_trend: String(insightsData.capacity_trend) || "stable",
            recent_capacity: Number(insightsData.recent_capacity) || 0,
            overall_attendance: Number(insightsData.overall_attendance) || 0,
          }
          
          console.log("Sanitized insights:", sanitizedInsights)
          setInsights(sanitizedInsights)
        } else {
          console.warn("Invalid insights data structure:", insightsData)
          setInsights(null)
        }
      } else {
        console.warn("No insights data received")
        setInsights(null)
      }

      // Process other data with logging
      console.log("Processing chart data...")
      setAttentionWeekly(sanitizeAttention(attWRaw ?? []))
      setAttentionDaily(sanitizeAttention(attDRaw ?? []))
      setAttentionHourly(sanitizeAttention(attHRaw ?? []))

      setStudentsWeekly(sanitizeStudents(stuWRaw ?? []))
      setStudentsDaily(sanitizeStudents(stuDRaw ?? []))
      setStudentsHourly(sanitizeStudents(stuHRaw ?? []))

      setCapacityTrends(sanitizeCapacity(capRaw ?? []))

      console.log("Data fetch completed successfully")
      
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred'
      console.error("Error fetching data:", errorMsg)
      setError(`Failed to fetch data: ${errorMsg}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [selectedDate])

  const handleChartClick = (chartId: ChartType) => {
    setExpandedChart(expandedChart === chartId ? null : chartId)
  }

  const getChartData = (
    type: "attention" | "students"
  ): AttentionData[] | StudentData[] => {
    switch (viewMode) {
      case "hourly":
        return type === "attention" ? attentionHourly : studentsHourly
      case "daily":
        return type === "attention" ? attentionDaily : studentsDaily
      case "weekly":
        return type === "attention" ? attentionWeekly : studentsWeekly
      default:
        return []
    }
  }

  const getXAxisKey = (): string => {
    switch (viewMode) {
      case "hourly":
        return "hour"
      case "daily":
        return "date"
      case "weekly":
        return "week"
      default:
        return "hour"
    }
  }

  const formatXAxisLabel = (value: any): string => {
    switch (viewMode) {
      case "hourly":
        return `${value}:00`
      case "daily":
        return formatDateLabel(value)
      case "weekly":
        return `Week ${value}`
      default:
        return String(value)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1e1b4b] to-[#0f0f23] flex items-center justify-center">
        <div className="text-white text-2xl font-semibold animate-pulse">
          Loading ClassSight Analytics...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1e1b4b] to-[#0f0f23] flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-2xl font-semibold mb-4">
            Error Loading Dashboard
          </div>
          <div className="text-gray-300 mb-4">{error}</div>
          <button 
            onClick={fetchData}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1e1b4b] to-[#0f0f23] p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4 drop-shadow-2xl">
          ClassSight Analytics
        </h1>
        <p className="text-gray-300 text-xl">
          AI-Powered Classroom Attention Monitoring & Insights
        </p>
      </div>

      {/* Debug Info (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-slate-800/50 p-4 rounded-lg text-white text-sm">
          <strong>Debug Info:</strong>
          <div>Insights loaded: {insights ? 'Yes' : 'No'}</div>
          {insights && (
            <div>Sample insight: Overall attention = {insights.overall_attention}%</div>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div className="flex gap-3">
          {(["hourly", "daily", "weekly"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                viewMode === mode
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25"
                  : "bg-slate-800/70 text-gray-300 hover:bg-slate-700/70 border border-slate-600"
              }`}
            >
              <Filter className="w-4 h-4 inline mr-2" />
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>

        {viewMode === "hourly" && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-800/70 border border-slate-600 text-white focus:border-purple-500 focus:outline-none"
          />
        )}
      </div>

      {/* Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-purple-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-purple-400" />
              Overall Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400">
              {insights?.overall_attention?.toFixed(1) || '0.0'}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-blue-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <Users className="w-4 h-4 mr-2 text-blue-400" />
              Total Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {insights?.total_sessions || 0}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-green-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-green-400" />
              Peak Hour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {insights?.peak_attention_hour || 9}:00
            </div>
            <p className="text-xs text-gray-400">
              {insights?.peak_attention_score?.toFixed(1) || '0.0'}% attention
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-yellow-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-yellow-400" />
              Best Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-400">
              {insights?.best_day_of_week || "Monday"}
            </div>
            <p className="text-xs text-gray-400">
              {insights?.best_day_attention?.toFixed(1) || '0.0'}% attention
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-pink-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-pink-400" />
              Capacity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-pink-400 capitalize">
              {insights?.capacity_trend || "stable"}
            </div>
            <p className="text-xs text-gray-400">
              {insights?.recent_capacity?.toFixed(1) || '0.0'} avg students
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 text-white hover:shadow-cyan-500/10 transition-all duration-300 hover:scale-105">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center">
              <Eye className="w-4 h-4 mr-2 text-cyan-400" />
              Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-400">
              {insights?.overall_attendance?.toFixed(1) || '0.0'}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Attention vs Distraction Chart */}
        <Card
          className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 cursor-pointer transition-all duration-500 hover:shadow-purple-500/20 ${
            expandedChart === "attention"
              ? "lg:col-span-2 xl:col-span-3 transform scale-105"
              : ""
          }`}
          onClick={() => handleChartClick("attention")}
        >
          <CardHeader>
            <CardTitle className="text-white text-xl font-bold flex items-center">
              <Brain className="w-6 h-6 mr-3 text-purple-400" />
              Attention vs Distraction (
              {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)})
            </CardTitle>
            <CardDescription className="text-gray-400">
              Classroom engagement patterns over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={expandedChart === "attention" ? "h-96" : "h-64"}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData("attention") as AttentionData[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey={getXAxisKey()}
                    stroke="#d1d5db"
                    fontSize={12}
                    tickFormatter={formatXAxisLabel}
                  />
                  <YAxis stroke="#d1d5db" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "12px",
                      color: "#F3F4F6",
                    }}
                    formatter={(value: any, name: any) => [
                      `${Math.round(Number(value))}%`,
                      name === "avg_attention_rate"
                        ? "Attention"
                        : "Distraction",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="avg_attention_rate"
                    connectNulls
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2 }}
                    name="Attention"
                  />
                  <Line
                    type="monotone"
                    dataKey="avg_distraction_rate"
                    connectNulls
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#ef4444", strokeWidth: 2 }}
                    name="Distraction"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Students Chart */}
        <Card
          className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 cursor-pointer transition-all duration-500 hover:shadow-blue-500/20 ${
            expandedChart === "students"
              ? "lg:col-span-2 xl:col-span-3 transform scale-105"
              : ""
          }`}
          onClick={() => handleChartClick("students")}
        >
          <CardHeader>
            <CardTitle className="text-white text-xl font-bold flex items-center">
              <Users className="w-6 h-6 mr-3 text-blue-400" />
              Max vs Min Students (
              {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)})
            </CardTitle>
            <CardDescription className="text-gray-400">
              Classroom occupancy patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={expandedChart === "students" ? "h-96" : "h-64"}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData("students") as StudentData[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey={getXAxisKey()}
                    stroke="#d1d5db"
                    fontSize={12}
                    tickFormatter={formatXAxisLabel}
                  />
                  <YAxis stroke="#d1d5db" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "12px",
                      color: "#F3F4F6",
                    }}
                    formatter={(value: any, name: any) => [
                      `${Math.round(Number(value))}`,
                      name === "max_students_no"
                        ? "Max Students"
                        : "Min Students",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="max_students_no"
                    connectNulls
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
                    name="Max Students"
                  />
                  <Line
                    type="monotone"
                    dataKey="min_students_no"
                    connectNulls
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={{ fill: "#06b6d4", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#06b6d4", strokeWidth: 2 }}
                    name="Min Students"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Capacity Trends Chart */}
        <Card
          className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 cursor-pointer transition-all duration-500 hover:shadow-green-500/20 ${
            expandedChart === "capacity"
              ? "lg:col-span-2 xl:col-span-3 transform scale-105"
              : ""
          }`}
          onClick={() => handleChartClick("capacity")}
        >
          <CardHeader>
            <CardTitle className="text-white text-xl font-bold flex items-center">
              <TrendingUp className="w-6 h-6 mr-3 text-green-400" />
              Student Capacity Trends
            </CardTitle>
            <CardDescription className="text-gray-400">
              Enrollment and capacity over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={expandedChart === "capacity" ? "h-96" : "h-64"}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={capacityTrends.slice(-30)}>
                  <defs>
                    <linearGradient id="enrolledGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="avgGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="date"
                    stroke="#d1d5db"
                    fontSize={12}
                    tickFormatter={formatDateLabel}
                  />
                  <YAxis stroke="#d1d5db" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "12px",
                      color: "#F3F4F6",
                    }}
                    labelFormatter={formatDateLabel}
                    formatter={(value: any, name: any) => [
                      Math.round(Number(value)),
                      name === "students_enrolled"
                        ? "Enrolled"
                        : name === "avg_students_no"
                        ? "Average Present"
                        : name === "max_students_no"
                        ? "Maximum"
                        : "Minimum",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="students_enrolled"
                    connectNulls
                    stackId="1"
                    stroke="#10b981"
                    fill="url(#enrolledGradient)"
                    strokeWidth={2}
                    name="Enrolled"
                  />
                  <Area
                    type="monotone"
                    dataKey="avg_students_no"
                    connectNulls
                    stackId="2"
                    stroke="#f59e0b"
                    fill="url(#avgGradient)"
                    strokeWidth={2}
                    name="Average Present"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Click instruction */}
      <div className="text-center mt-8">
        <p className="text-gray-400 text-sm">
          💡 Click on any chart to expand it for a better view
        </p>
      </div>
    </div>
  )
}