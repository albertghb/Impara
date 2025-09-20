import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date) {
  const now = new Date()
  const target = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return 'Just now'
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} day${days > 1 ? 's' : ''} ago`
  } else {
    return formatDate(date)
  }
}

export function formatNumber(num: number) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function generateSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function getInitials(firstName?: string, lastName?: string) {
  const first = firstName?.charAt(0) || ''
  const last = lastName?.charAt(0) || ''
  return (first + last).toUpperCase() || '??'
}

export function validateEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string) {
  return password.length >= 6
}

export function getPriorityColor(priority: string) {
  switch (priority.toLowerCase()) {
    case 'urgent':
      return 'text-red-400 bg-red-500/20 border-red-500/30'
    case 'important':
      return 'text-orange-400 bg-orange-500/20 border-orange-500/30'
    case 'normal':
    default:
      return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
  }
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'published':
      return 'text-green-400 bg-green-500/20 border-green-500/30'
    case 'draft':
      return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
    case 'archived':
      return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
    default:
      return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
  }
}

export function getRoleColor(role: string) {
  switch (role.toLowerCase()) {
    case 'admin':
      return 'text-purple-400 bg-purple-500/20 border-purple-500/30'
    case 'editor':
      return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
    case 'author':
      return 'text-green-400 bg-green-500/20 border-green-500/30'
    default:
      return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
  }
}

export function downloadFile(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function copyToClipboard(text: string) {
  return navigator.clipboard.writeText(text)
}
