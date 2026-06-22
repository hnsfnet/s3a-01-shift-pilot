import { ChevronDown, Calendar } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { fetchEmployees } from '@/api'

export default function TopBar() {
  const {
    stores,
    currentStoreId,
    setCurrentStoreId,
    loadSummary,
    loadShifts,
    loadLeaves,
  } = useAppStore()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedStore = stores.find((s) => s.id === currentStoreId)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const today = new Date()
  const formattedDate = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  const handleSelectStore = async (id: number) => {
    setCurrentStoreId(id)
    setIsOpen(false)
    try {
      const [employees] = await Promise.all([
        fetchEmployees(id),
      ])
      useAppStore.setState({ employees })
    } catch (err) {
      console.error('Failed to load employees for store:', err)
    }
    loadSummary()
    loadShifts()
    loadLeaves()
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6">
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition-all hover:border-zinc-300 hover:bg-zinc-50"
        >
          <span>{selectedStore?.name ?? '选择门店'}</span>
          <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
        </button>
        {isOpen && (
          <div className="absolute left-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
            {stores.map((store) => (
              <button
                key={store.id}
                onClick={() => handleSelectStore(store.id)}
                className={cn(
                  'flex w-full flex-col items-start px-4 py-3 text-left text-sm transition-colors',
                  store.id === currentStoreId
                    ? 'bg-primary-50 text-primary'
                    : 'text-zinc-700 hover:bg-zinc-50'
                )}
              >
                <span className="font-medium">{store.name}</span>
                <span className="text-xs text-zinc-500">{store.address}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 text-sm text-zinc-600">
        <Calendar className="h-4 w-4 text-zinc-400" />
        <span>{formattedDate}</span>
      </div>
    </header>
  )
}

