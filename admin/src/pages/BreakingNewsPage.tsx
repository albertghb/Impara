import { motion } from 'framer-motion'
import { Plus, Zap, Edit, Trash2, Eye, Calendar, ToggleLeft, ToggleRight, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { breakingNewsAPI } from '../lib/api'
import { validateForm, commonRules, hasErrors, getFirstError } from '../lib/validation'
import toast from 'react-hot-toast'

interface BreakingNews {
  id: string
  title: string
  content: string
  image?: string
  category: string
  priority: string
  isActive: boolean
  views: number
  trending: boolean
  createdAt: string
  updatedAt: string
}

interface NewBreakingNews {
  title: string
  content: string
  category: string
  priority: string
  image?: string
}

export const BreakingNewsPage = () => {
  const [breakingNews, setBreakingNews] = useState<BreakingNews[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingItem, setEditingItem] = useState<BreakingNews | null>(null)
  const [formData, setFormData] = useState<NewBreakingNews>({
    title: '',
    content: '',
    category: 'LOCAL',
    priority: 'IMPORTANT'
  })

  const categories = ['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']
  const priorities = ['URGENT', 'IMPORTANT', 'NORMAL']

  useEffect(() => {
    loadBreakingNews()
  }, [])

  const loadBreakingNews = async () => {
    try {
      setLoading(true)
      const response = await breakingNewsAPI.getAll()
      setBreakingNews(response.data.data?.breakingNews || [])
    } catch (error) {
      console.error('Failed to load breaking news:', error)
      toast.error('Failed to load breaking news')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form data
    const validationRules = {
      title: commonRules.title,
      content: commonRules.content,
      category: { required: true },
      priority: { required: true }
    }

    const errors = validateForm(formData, validationRules)
    
    if (hasErrors(errors)) {
      const firstError = getFirstError(errors)
      toast.error(firstError || 'Please fix form errors')
      return
    }

    try {
      const submitData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        category: formData.category,
        priority: formData.priority,
        image: formData.image || null
      }

      if (editingItem) {
        await breakingNewsAPI.update(editingItem.id, submitData)
        toast.success('Breaking news updated successfully')
      } else {
        await breakingNewsAPI.create(submitData)
        toast.success('Breaking news created successfully')
      }
      
      setFormData({ title: '', content: '', category: 'LOCAL', priority: 'IMPORTANT' })
      setShowAddForm(false)
      setEditingItem(null)
      loadBreakingNews()
    } catch (error) {
      console.error('Failed to save breaking news:', error)
      toast.error('Failed to save breaking news')
    }
  }

  const handleEdit = (item: BreakingNews) => {
    setEditingItem(item)
    setFormData({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
      image: item.image
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return
    
    try {
      await breakingNewsAPI.delete(id)
      toast.success('Breaking news deleted successfully')
      loadBreakingNews()
    } catch (error) {
      console.error('Failed to delete breaking news:', error)
      toast.error('Failed to delete breaking news')
    }
  }

  const handleToggleActive = async (id: string) => {
    try {
      await breakingNewsAPI.toggleActive(id)
      toast.success('Status updated successfully')
      loadBreakingNews()
    } catch (error) {
      console.error('Failed to toggle status:', error)
      toast.error('Failed to update status')
    }
  }

  const handleToggleTrending = async (id: string) => {
    try {
      await breakingNewsAPI.toggleTrending(id)
      toast.success('Trending status updated successfully')
      loadBreakingNews()
    } catch (error) {
      console.error('Failed to toggle trending:', error)
      toast.error('Failed to update trending status')
    }
  }

  const resetForm = () => {
    setFormData({ title: '', content: '', category: 'LOCAL', priority: 'IMPORTANT' })
    setShowAddForm(false)
    setEditingItem(null)
  }
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-3xl font-bold gradient-text">Breaking News</h1>
        <button 
          onClick={() => setShowAddForm(true)}
          className="admin-button bg-red-600 text-white px-4 py-2 hover:bg-red-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Breaking News
        </button>
      </motion.div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="admin-card p-6"
        >
          <h2 className="text-xl font-semibold mb-4">
            {editingItem ? 'Edit Breaking News' : 'Add Breaking News'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="admin-input w-full"
                placeholder="Enter breaking news title..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Content *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="admin-input w-full h-24 resize-none"
                placeholder="Enter breaking news content..."
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="admin-input w-full"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="admin-input w-full"
                >
                  {priorities.map(priority => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="admin-button bg-red-600 text-white px-6 py-2 hover:bg-red-700"
              >
                {editingItem ? 'Update' : 'Create'} Breaking News
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="admin-button bg-gray-600 text-white px-6 py-2 hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Breaking News List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="admin-card p-6"
      >
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading breaking news...</p>
          </div>
        ) : breakingNews.length > 0 ? (
          <div className="space-y-4">
            {breakingNews.map((item) => (
              <div key={item.id} className="flex items-start gap-4 p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                <Zap className={`w-5 h-5 mt-1 flex-shrink-0 ${
                  item.priority === 'URGENT' ? 'text-red-500' :
                  item.priority === 'IMPORTANT' ? 'text-orange-500' : 'text-yellow-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground mb-1 line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {item.content}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {item.views}
                        </span>
                        <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                          {item.category}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${
                          item.priority === 'URGENT' ? 'bg-red-100 text-red-800' :
                          item.priority === 'IMPORTANT' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {item.priority}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${
                          item.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {item.trending && (
                          <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-800">
                            Trending
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleActive(item.id)}
                        className={`admin-button p-2 ${
                          item.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'
                        } text-white`}
                        title={item.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {item.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleToggleTrending(item.id)}
                        className={`admin-button p-2 ${
                          item.trending ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-600 hover:bg-gray-700'
                        } text-white`}
                        title={item.trending ? 'Remove from trending' : 'Add to trending'}
                      >
                        <TrendingUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(item)}
                        className="admin-button bg-blue-600 text-white p-2 hover:bg-blue-700"
                        title="Edit breaking news"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="admin-button bg-red-600 text-white p-2 hover:bg-red-700"
                        title="Delete breaking news"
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
            <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No breaking news</h3>
            <p className="text-muted-foreground mb-4">Add urgent news updates to keep your audience informed.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="admin-button bg-red-600 text-white px-4 py-2 hover:bg-red-700"
            >
              Add Breaking News
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
