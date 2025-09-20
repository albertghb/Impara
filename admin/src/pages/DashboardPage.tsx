import { motion } from 'framer-motion'
import { FileText, Users, Zap, Eye, TrendingUp, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { analyticsAPI, articlesAPI, usersAPI, breakingNewsAPI } from '../lib/api'
import toast from 'react-hot-toast'

interface DashboardStats {
  totalArticles: number
  totalUsers: number
  totalBreakingNews: number
  totalViews: number
  recentArticles: any[]
  recentActivity: any[]
}

export const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalArticles: 0,
    totalUsers: 0,
    totalBreakingNews: 0,
    totalViews: 0,
    recentArticles: [],
    recentActivity: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load dashboard analytics
      const [dashboardRes, articlesRes, usersRes, breakingNewsRes] = await Promise.all([
        analyticsAPI.getDashboard().catch(() => ({ data: { data: {} } })),
        articlesAPI.getAll({ limit: 5 }).catch(() => ({ data: { data: { articles: [] } } })),
        usersAPI.getAll({ limit: 10 }).catch(() => ({ data: { data: { users: [] } } })),
        breakingNewsAPI.getAll({ limit: 10 }).catch(() => ({ data: { data: { breakingNews: [] } } }))
      ])

      const dashboardData = dashboardRes.data.data || {}
      const articles = articlesRes.data.data?.articles || []
      const users = usersRes.data.data?.users || []
      const breakingNews = breakingNewsRes.data.data?.breakingNews || []

      setStats({
        totalArticles: articles.length,
        totalUsers: users.length,
        totalBreakingNews: breakingNews.length,
        totalViews: dashboardData.totalViews || 0,
        recentArticles: articles.slice(0, 5),
        recentActivity: [
          ...articles.slice(0, 3).map(article => ({
            type: 'article',
            title: `Article "${article.title}" published`,
            time: new Date(article.createdAt).toLocaleString(),
            icon: FileText
          })),
          ...breakingNews.slice(0, 2).map(news => ({
            type: 'breaking',
            title: `Breaking news "${news.title}" added`,
            time: new Date(news.createdAt).toLocaleString(),
            icon: Zap
          }))
        ]
      })
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { name: 'Total Articles', value: stats.totalArticles.toString(), icon: FileText, color: 'text-blue-400' },
    { name: 'Active Users', value: stats.totalUsers.toString(), icon: Users, color: 'text-green-400' },
    { name: 'Breaking News', value: stats.totalBreakingNews.toString(), icon: Zap, color: 'text-red-400' },
    { name: 'Total Views', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'text-purple-400' },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Last updated: {new Date().toLocaleString()}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="admin-card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-2xl font-bold text-foreground">
                  {loading ? '...' : stat.value}
                </p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity and Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="admin-card p-6"
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Recent Activity
          </h2>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-4 text-muted-foreground">Loading...</div>
            ) : stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-muted/20">
                  <activity.icon className="w-4 h-4 text-blue-500" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                No recent activity
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Articles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="admin-card p-6"
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Recent Articles
          </h2>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-4 text-muted-foreground">Loading...</div>
            ) : stats.recentArticles.length > 0 ? (
              stats.recentArticles.map((article) => (
                <div key={article.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/20">
                  <FileText className="w-4 h-4 text-blue-500 mt-1" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground line-clamp-1">
                      {article.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {article.category} • {new Date(article.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {article.views || 0}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        article.status === 'PUBLISHED' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {article.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                No articles yet
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
