import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  Eye, 
  TrendingUp, 
  Activity, 
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

// This would normally come from your API
const mockData = {
  summary: {
    totalRooms: 12,
    activeRooms: 8,
    averageAttention: 85,
    averageOccupancy: 68,
  },
  rooms: [
    {
      id: '1',
      name: 'Classroom A-101',
      occupancy: 24,
      capacity: 30,
      attentionScore: 92,
      status: 'active' as const,
      lastUpdated: '2 minutes ago'
    },
    {
      id: '2',
      name: 'Classroom B-205',
      occupancy: 18,
      capacity: 25,
      attentionScore: 78,
      status: 'active' as const,
      lastUpdated: '1 minute ago'
    },
    {
      id: '3',
      name: 'Lab C-301',
      occupancy: 15,
      capacity: 20,
      attentionScore: 88,
      status: 'active' as const,
      lastUpdated: '3 minutes ago'
    },
    {
      id: '4',
      name: 'Lecture Hall D-400',
      occupancy: 0,
      capacity: 50,
      attentionScore: 0,
      status: 'inactive' as const,
      lastUpdated: '1 hour ago'
    }
  ]
}

export default function DashboardPage() {
  const { summary, rooms } = mockData

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Real-time classroom analytics and occupancy monitoring
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalRooms}</div>
            <p className="text-xs text-muted-foreground">
              {summary.activeRooms} currently active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Rooms</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.activeRooms}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((summary.activeRooms / summary.totalRooms) * 100)}% of total rooms
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Attention</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.averageAttention}%</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +2.5% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Occupancy</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.averageOccupancy}%</div>
            <p className="text-xs text-muted-foreground">
              Across all active rooms
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Room Status Cards */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Room Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <Card key={room.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{room.name}</CardTitle>
                  <Badge 
                    variant={room.status === 'active' ? 'default' : 'secondary'}
                    className={room.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                  >
                    {room.status === 'active' ? (
                      <CheckCircle className="w-3 h-3 mr-1" />
                    ) : (
                      <AlertCircle className="w-3 h-3 mr-1" />
                    )}
                    {room.status}
                  </Badge>
                </div>
                <CardDescription className="flex items-center text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  Last updated {room.lastUpdated}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Occupancy */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Occupancy</span>
                    <span className="text-sm text-gray-600">
                      {room.occupancy}/{room.capacity}
                    </span>
                  </div>
                  <Progress 
                    value={(room.occupancy / room.capacity) * 100} 
                    className="h-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {Math.round((room.occupancy / room.capacity) * 100)}% capacity
                  </p>
                </div>

                {/* Attention Score */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Attention Score</span>
                    <span className="text-sm text-gray-600">
                      {room.attentionScore}%
                    </span>
                  </div>
                  <Progress 
                    value={room.attentionScore} 
                    className="h-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {room.attentionScore >= 80 ? 'Excellent' : 
                     room.attentionScore >= 60 ? 'Good' : 
                     room.attentionScore > 0 ? 'Needs Attention' : 'No Data'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates from your classrooms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm">
                  <strong>Classroom A-101</strong> reached 95% attention score
                </p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm">
                  <strong>Lab C-301</strong> occupancy increased to 75%
                </p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm">
                  <strong>Classroom B-205</strong> attention score dropped to 65%
                </p>
                <p className="text-xs text-gray-500">8 minutes ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}