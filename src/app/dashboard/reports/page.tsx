import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Eye,
  Users,
  Clock,
  MoreHorizontal
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Mock data for reports
const mockReports = [
  {
    id: '1',
    date: '2024-01-20',
    title: 'Daily Classroom Analytics',
    description: 'Comprehensive analysis of classroom performance and student engagement',
    summary: {
      totalSessions: 24,
      averageOccupancy: 78,
      averageAttention: 84,
      peakOccupancy: 95
    },
    status: 'completed',
    generatedAt: '2024-01-20T18:30:00Z',
    rooms: [
      { name: 'A-101', occupancy: 85, attention: 92, sessions: 6 },
      { name: 'B-205', occupancy: 72, attention: 78, sessions: 5 },
      { name: 'C-301', occupancy: 76, attention: 88, sessions: 7 }
    ]
  },
  {
    id: '2',
    date: '2024-01-19',
    title: 'Daily Classroom Analytics',
    description: 'Comprehensive analysis of classroom performance and student engagement',
    summary: {
      totalSessions: 26,
      averageOccupancy: 82,
      averageAttention: 79,
      peakOccupancy: 98
    },
    status: 'completed',
    generatedAt: '2024-01-19T18:30:00Z',
    rooms: [
      { name: 'A-101', occupancy: 88, attention: 85, sessions: 6 },
      { name: 'B-205', occupancy: 75, attention: 74, sessions: 6 },
      { name: 'C-301', occupancy: 84, attention: 82, sessions: 8 }
    ]
  },
  {
    id: '3',
    date: '2024-01-18',
    title: 'Daily Classroom Analytics',
    description: 'Comprehensive analysis of classroom performance and student engagement',
    summary: {
      totalSessions: 22,
      averageOccupancy: 71,
      averageAttention: 86,
      peakOccupancy: 89
    },
    status: 'completed',
    generatedAt: '2024-01-18T18:30:00Z',
    rooms: [
      { name: 'A-101', occupancy: 79, attention: 91, sessions: 5 },
      { name: 'B-205', occupancy: 68, attention: 83, sessions: 5 },
      { name: 'C-301', occupancy: 66, attention: 84, sessions: 6 }
    ]
  }
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600 mt-2">
            Daily reports and analytics for all your classrooms
          </p>
        </div>
        <Button className="flex items-center">
          <FileText className="mr-2 h-4 w-4" />
          Generate New Report
        </Button>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {mockReports.map((report, index) => {
          const prevReport = mockReports[index + 1]
          const occupancyTrend = prevReport 
            ? report.summary.averageOccupancy - prevReport.summary.averageOccupancy
            : 0
          const attentionTrend = prevReport 
            ? report.summary.averageAttention - prevReport.summary.averageAttention
            : 0

          return (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                      <CardDescription className="flex items-center mt-1">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(report.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {report.status}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                        <p className="text-2xl font-bold text-gray-900">{report.summary.totalSessions}</p>
                      </div>
                      <Clock className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Avg Occupancy</p>
                        <div className="flex items-center">
                          <p className="text-2xl font-bold text-gray-900">{report.summary.averageOccupancy}%</p>
                          {occupancyTrend !== 0 && (
                            <div className="ml-2 flex items-center">
                              {occupancyTrend > 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-500" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-500" />
                              )}
                              <span className={`text-xs ml-1 ${
                                occupancyTrend > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {Math.abs(occupancyTrend)}%
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <Users className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Avg Attention</p>
                        <div className="flex items-center">
                          <p className="text-2xl font-bold text-gray-900">{report.summary.averageAttention}%</p>
                          {attentionTrend !== 0 && (
                            <div className="ml-2 flex items-center">
                              {attentionTrend > 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-500" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-500" />
                              )}
                              <span className={`text-xs ml-1 ${
                                attentionTrend > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {Math.abs(attentionTrend)}%
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <Eye className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Peak Occupancy</p>
                        <p className="text-2xl font-bold text-gray-900">{report.summary.peakOccupancy}%</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Room Breakdown */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Room Performance</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {report.rooms.map((room) => (
                      <div key={room.name} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">{room.name}</span>
                          <span className="text-xs text-gray-500">{room.sessions} sessions</span>
                        </div>
                        
                        <div className="space-y-2">
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span>Occupancy</span>
                              <span>{room.occupancy}%</span>
                            </div>
                            <Progress value={room.occupancy} className="h-1" />
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span>Attention</span>
                              <span>{room.attention}%</span>
                            </div>
                            <Progress value={room.attention} className="h-1" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Generated on {new Date(report.generatedAt).toLocaleString()}</span>
                    <Button variant="outline" size="sm" className="flex items-center">
                      <Download className="mr-2 h-3 w-3" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}