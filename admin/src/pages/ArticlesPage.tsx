import { motion } from 'framer-motion'
import { Plus, Search, Filter, FileText, Edit, Trash2, Eye, Calendar, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { articlesAPI } from '../lib/api'
import toast from 'react-hot-toast'

interface Article {
  id: string
  title: string
  slug: string
  excerpt?: string
  category: string
  status: string
  featured: boolean
  views: number
  likes: number
  createdAt: string
  updatedAt: string
  author: {
    firstName?: string
    lastName?: string
    username: string
  }
}

export const ArticlesPage = () => {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')

  const categories = ['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']
  const statuses = ['DRAFT', 'PUBLISHED', 'ARCHIVED']

  useEffect(() => {
    loadArticles()
  }, [])

  const loadArticles = async () => {
    try {
      setLoading(true)
      const response = await articlesAPI.getAll({
        search: searchTerm,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined
      })
      setArticles(response.data.data?.articles || [])
    } catch (error) {
      console.error('Failed to load articles:', error)
      toast.error('Failed to load articles')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return
    
    try {
      await articlesAPI.delete(id)
      toast.success('Article deleted successfully')
      loadArticles()
    } catch (error) {
      console.error('Failed to delete article:', error)
      toast.error('Failed to delete article')
    }
  }

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory
    const matchesStatus = selectedStatus === 'all' || article.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      loadArticles()
    }, 500)
    return () => clearTimeout(debounceTimer)
  }, [searchTerm, selectedCategory, selectedStatus])
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-3xl font-bold gradient-text">Articles</h1>
        <Link
          to="/articles/new"
          className="admin-button bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Article
        </Link>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="admin-card p-4"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-input pl-10 w-full"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="admin-input"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="admin-input"
            >
              <option value="all">All Status</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Articles List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="admin-card p-6"
      >
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading articles...</p>
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="space-y-4">
            {filteredArticles.map((article) => (
              <div key={article.id} className="flex items-start gap-4 p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                <FileText className="w-5 h-5 text-blue-500 mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground mb-1 line-clamp-1">
                        {article.title}
                      </h3>
                      {article.excerpt && (
                        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                          {article.excerpt}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {article.author.firstName && article.author.lastName 
                            ? `${article.author.firstName} ${article.author.lastName}`
                            : article.author.username}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(article.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {article.views}
                        </span>
                        <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                          {article.category}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${
                          article.status === 'PUBLISHED' 
                            ? 'bg-green-100 text-green-800'
                            : article.status === 'DRAFT'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {article.status}
                        </span>
                        {article.featured && (
                          <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link
                        to={`/articles/${article.id}/edit`}
                        className="admin-button bg-blue-600 text-white p-2 hover:bg-blue-700"
                        title="Edit article"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(article.id, article.title)}
                        className="admin-button bg-red-600 text-white p-2 hover:bg-red-700"
                        title="Delete article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' 
                ? 'No articles found' 
                : 'No articles yet'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by creating your first article.'}
            </p>
            <Link
              to="/articles/new"
              className="admin-button bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90"
            >
              Create Article
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  )
}
