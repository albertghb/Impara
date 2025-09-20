import { motion } from 'framer-motion'
import { Save, Globe, Database, Shield, Palette, Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { settingsAPI } from '../lib/api'
import toast from 'react-hot-toast'

interface SettingItem {
  key: string
  value: string
  type: string
}

interface SettingsData {
  site_name: string
  site_description: string
  articles_per_page: number
  enable_comments: boolean
  social_links: {
    facebook: string
    twitter: string
    instagram: string
  }
  email_notifications: boolean
  maintenance_mode: boolean
  max_file_size: number
  allowed_file_types: string
}

export const SettingsPage = () => {
  const [settings, setSettings] = useState<SettingsData>({
    site_name: '',
    site_description: '',
    articles_per_page: 10,
    enable_comments: true,
    social_links: {
      facebook: '',
      twitter: '',
      instagram: ''
    },
    email_notifications: true,
    maintenance_mode: false,
    max_file_size: 10,
    allowed_file_types: 'jpg,jpeg,png,gif,webp'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'content', label: 'Content', icon: Database },
    { id: 'social', label: 'Social Media', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ]

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const response = await settingsAPI.getAll()
      const settingsData = response.data.data?.settings || []
      
      // Convert array of settings to object
      const settingsObj: any = {}
      settingsData.forEach((setting: SettingItem) => {
        if (setting.type === 'json') {
          try {
            settingsObj[setting.key] = JSON.parse(setting.value)
          } catch {
            settingsObj[setting.key] = setting.value
          }
        } else if (setting.type === 'boolean') {
          settingsObj[setting.key] = setting.value === 'true'
        } else if (setting.type === 'number') {
          settingsObj[setting.key] = parseInt(setting.value) || 0
        } else {
          settingsObj[setting.key] = setting.value
        }
      })
      
      setSettings(prev => ({ ...prev, ...settingsObj }))
    } catch (error) {
      console.error('Failed to load settings:', error)
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    // Validate required fields
    if (!settings.site_name.trim()) {
      toast.error('Site name is required')
      return
    }

    try {
      setSaving(true)
      
      // Convert settings object to array format for API
      const settingsArray = Object.entries(settings).map(([key, value]) => {
        let type = 'string'
        let stringValue = String(value)
        
        if (typeof value === 'boolean') {
          type = 'boolean'
          stringValue = String(value)
        } else if (typeof value === 'number') {
          type = 'number'
          stringValue = String(value)
        } else if (typeof value === 'object') {
          type = 'json'
          stringValue = JSON.stringify(value)
        }
        
        return { key, value: stringValue, type }
      })
      
      // Save all settings
      await settingsAPI.bulkUpdate({ settings: settingsArray })
      toast.success('Settings saved successfully')
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const updateSocialLink = (platform: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      social_links: {
        ...prev.social_links,
        [platform]: value
      }
    }))
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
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
        <h1 className="text-3xl font-bold gradient-text">Settings</h1>
      </motion.div>

      {/* Settings Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="admin-card p-6"
      >
        <div className="flex flex-wrap gap-2 mb-6 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Site Name
              </label>
              <input
                type="text"
                value={settings.site_name}
                onChange={(e) => updateSetting('site_name', e.target.value)}
                className="admin-input w-full"
                placeholder="Your News Site Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Site Description
              </label>
              <textarea
                value={settings.site_description}
                onChange={(e) => updateSetting('site_description', e.target.value)}
                className="admin-input w-full h-24 resize-none"
                placeholder="Brief description of your news platform"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Max File Size (MB)
                </label>
                <input
                  type="number"
                  value={settings.max_file_size}
                  onChange={(e) => updateSetting('max_file_size', parseInt(e.target.value) || 0)}
                  className="admin-input w-full"
                  min="1"
                  max="100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Allowed File Types
                </label>
                <input
                  type="text"
                  value={settings.allowed_file_types}
                  onChange={(e) => updateSetting('allowed_file_types', e.target.value)}
                  className="admin-input w-full"
                  placeholder="jpg,jpeg,png,gif,webp"
                />
              </div>
            </div>
          </div>
        )}

        {/* Content Settings */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Articles Per Page
              </label>
              <input
                type="number"
                value={settings.articles_per_page}
                onChange={(e) => updateSetting('articles_per_page', parseInt(e.target.value) || 10)}
                className="admin-input w-full"
                min="1"
                max="50"
              />
            </div>
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h3 className="font-medium text-foreground">Enable Comments</h3>
                <p className="text-sm text-muted-foreground">Allow users to comment on articles</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enable_comments}
                  onChange={(e) => updateSetting('enable_comments', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        )}

        {/* Social Media Settings */}
        {activeTab === 'social' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Facebook URL
              </label>
              <input
                type="url"
                value={settings.social_links.facebook}
                onChange={(e) => updateSocialLink('facebook', e.target.value)}
                className="admin-input w-full"
                placeholder="https://facebook.com/yourpage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Twitter URL
              </label>
              <input
                type="url"
                value={settings.social_links.twitter}
                onChange={(e) => updateSocialLink('twitter', e.target.value)}
                className="admin-input w-full"
                placeholder="https://twitter.com/youraccount"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Instagram URL
              </label>
              <input
                type="url"
                value={settings.social_links.instagram}
                onChange={(e) => updateSocialLink('instagram', e.target.value)}
                className="admin-input w-full"
                placeholder="https://instagram.com/youraccount"
              />
            </div>
          </div>
        )}

        {/* Notifications Settings */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h3 className="font-medium text-foreground">Email Notifications</h3>
                <p className="text-sm text-muted-foreground">Receive email notifications for important events</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.email_notifications}
                  onChange={(e) => updateSetting('email_notifications', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h3 className="font-medium text-foreground">Maintenance Mode</h3>
                <p className="text-sm text-muted-foreground">Put the site in maintenance mode</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenance_mode}
                  onChange={(e) => updateSetting('maintenance_mode', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
            {settings.maintenance_mode && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">
                  ⚠️ Maintenance mode is enabled. Only administrators can access the site.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Save Button */}
        <div className="flex items-center justify-end pt-6 border-t border-border">
          <button
            onClick={handleSave}
            disabled={saving}
            className="admin-button bg-primary text-primary-foreground px-6 py-2 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
