import { motion } from 'framer-motion'
import { ArrowLeft, Save, Upload, X, Eye, Star } from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { articlesAPI, uploadAPI } from '../lib/api'
// import { useAuth } from '../contexts/AuthContext' // Not currently used
import { validateForm, commonRules, hasErrors, getFirstError } from '../lib/validation'
import toast from 'react-hot-toast'

interface ArticleFormData {
  title: string
  content: string
  excerpt: string
  category: string
  tags: string[]
  status: string
  featured: boolean
  priority: string
  coverImage?: string
  images: string[]
}

export const ArticleEditPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  // const { user } = useAuth() // Not currently used
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  const [formData, setFormData] = useState<ArticleFormData>({
    title: '',
    content: '',
    excerpt: '',
    category: 'LOCAL',
    tags: [],
    status: 'DRAFT',
    featured: false,
    priority: 'NORMAL',
    coverImage: '',
    images: []
  })
  
  const [tagInput, setTagInput] = useState('')

  const categories = ['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']
  const statuses = ['DRAFT', 'PUBLISHED', 'ARCHIVED']
  const priorities = ['URGENT', 'IMPORTANT', 'NORMAL']

  const isEditing = !!id && id !== 'new'

  useEffect(() => {
    if (isEditing) {
      loadArticle()
    }
  }, [id])

  const loadArticle = async () => {
    if (!id || id === 'new') return
    
    try {
      setLoading(true)
      const response = await articlesAPI.getById(id)
      const article = response.data.data?.article
      
      if (article) {
        setFormData({
          title: article.title || '',
          content: article.content || '',
          excerpt: article.excerpt || '',
          category: article.category || 'LOCAL',
          tags: article.tags ? JSON.parse(article.tags) : [],
          status: article.status || 'DRAFT',
          featured: article.featured || false,
          priority: article.priority || 'NORMAL',
          coverImage: article.coverImage || '',
          images: article.images ? JSON.parse(article.images) : []
        })
      }
    } catch (error) {
      console.error('Failed to load article:', error)
      toast.error('Failed to load article')
      navigate('/articles')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (status?: string) => {
    // Validate form data
    const validationRules = {
      title: commonRules.title,
      content: commonRules.content,
      category: { required: true }
    }

    const errors = validateForm(formData, validationRules)
    
    if (hasErrors(errors)) {
      const firstError = getFirstError(errors)
      toast.error(firstError || 'Please fix form errors')
      return
    }

    try {
      setSaving(true)
      
      const submitData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        excerpt: formData.excerpt.trim(),
        category: formData.category,
        status: status || formData.status,
        featured: formData.featured,
        priority: formData.priority,
        coverImage: formData.coverImage || null,
        tags: JSON.stringify(formData.tags),
        images: JSON.stringify(formData.images),
        slug: generateSlug(formData.title),
        publishedAt: status === 'PUBLISHED' ? new Date().toISOString() : undefined
      }

      if (isEditing) {
        await articlesAPI.update(id!, submitData)
        toast.success('Article updated successfully')
      } else {
        await articlesAPI.create(submitData)
        toast.success('Article created successfully')
        navigate('/articles')
      }
    } catch (error: any) {
      console.error('Failed to save article:', error)
      const message = error.response?.data?.message || 'Failed to save article'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleImageUpload = async (file: File, isCover = false) => {
    try {
      setUploading(true)
      const response = await uploadAPI.uploadImage(file, 'article')
      const imageUrl = response.data.data?.url
      
      if (imageUrl) {
        if (isCover) {
          setFormData(prev => ({ ...prev, coverImage: imageUrl }))
        } else {
          setFormData(prev => ({ 
            ...prev, 
            images: [...prev.images, imageUrl] 
          }))
        }
        toast.success('Image uploaded successfully')
      }
    } catch (error) {
      console.error('Failed to upload image:', error)
      toast.error('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (imageUrl: string, isCover = false) => {
    if (isCover) {
      setFormData(prev => ({ ...prev, coverImage: '' }))
    } else {
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter(img => img !== imageUrl)
      }))
    }
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading article...</p>
        </div>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Link
            to="/articles"
            className="admin-button bg-secondary text-secondary-foreground p-2 hover:bg-secondary/90"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-3xl font-bold gradient-text">
            {isEditing ? 'Edit Article' : 'New Article'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleSubmit('DRAFT')}
            disabled={saving}
            className="admin-button bg-gray-600 text-white px-4 py-2 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Draft
          </button>
          <button 
            onClick={() => handleSubmit('PUBLISHED')}
            disabled={saving}
            className="admin-button bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Eye className="w-4 h-4" />
            )}
            Publish
          </button>
        </div>
      </motion.div>

      {/* Article Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="admin-card p-6"
      >
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="admin-input w-full"
              placeholder="Enter article title..."
              required
            />
            {formData.title && (
              <p className="text-xs text-muted-foreground mt-1">
                Slug: {generateSlug(formData.title)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Excerpt
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              rows={3}
              className="admin-input w-full resize-none"
              placeholder="Brief description of the article..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Content *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={15}
              className="admin-input w-full resize-none font-mono text-sm"
              placeholder="Write your article content in Markdown..."
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              You can use Markdown formatting for rich text
            </p>
          </div>

          {/* Cover Image */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Cover Image
            </label>
            {formData.coverImage ? (
              <div className="relative inline-block">
                <img 
                  src={formData.coverImage} 
                  alt="Cover" 
                  className="w-32 h-24 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage(formData.coverImage || '', true)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-lg p-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(file, true)
                  }}
                  className="hidden"
                  id="cover-upload"
                />
                <label
                  htmlFor="cover-upload"
                  className="flex flex-col items-center justify-center cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <Upload className="w-8 h-8 mb-2" />
                  <span>Click to upload cover image</span>
                </label>
              </div>
            )}
          </div>

          {/* Additional Images */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Additional Images
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.images.map((image, index) => (
                <div key={index} className="relative">
                  <img 
                    src={image} 
                    alt={`Image ${index + 1}`} 
                    className="w-20 h-16 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="w-2 h-2" />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-2 border-dashed border-border rounded-lg p-4">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || [])
                  files.forEach(file => handleImageUpload(file, false))
                }}
                className="hidden"
                id="images-upload"
              />
              <label
                htmlFor="images-upload"
                className="flex flex-col items-center justify-center cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <Upload className="w-6 h-6 mb-1" />
                <span className="text-sm">Add more images</span>
              </label>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:bg-primary/30 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="admin-input flex-1"
                placeholder="Add a tag..."
              />
              <button
                type="button"
                onClick={addTag}
                className="admin-button bg-secondary text-secondary-foreground px-4 py-2 hover:bg-secondary/90"
              >
                Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                Status
              </label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="admin-input w-full"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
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

          {/* Featured Toggle */}
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <h3 className="font-medium text-foreground">Featured Article</h3>
                <p className="text-sm text-muted-foreground">Mark this article as featured</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {uploading && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Uploading image...</p>
            </div>
          )}
        </form>
      </motion.div>
    </div>
  )
}
