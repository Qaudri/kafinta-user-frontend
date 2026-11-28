<script setup lang="ts">
import { computed } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock3,
  Eye,
  EyeOff,
  Filter,
  Home,
  Image,
  Info,
  Layers,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Monitor,
  Moon,
  Minus,
  Package,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Tag,
  TriangleAlert,
  Trash2,
  User,
  Wallet,
  X,
  Sun,
  type LucideIcon
} from '@lucide/vue'

const iconMap = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up-down': ArrowUpDown,
  bell: Bell,
  camera: Camera,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'circle-check': CircleCheck,
  'circle-x': CircleX,
  clock: Clock3,
  dashboard: LayoutDashboard,
  eye: Eye,
  'eye-off': EyeOff,
  filter: Filter,
  home: Home,
  image: Image,
  info: Info,
  layers: Layers,
  loader: LoaderCircle,
  logout: LogOut,
  'map-pin': MapPin,
  menu: Menu,
  messages: MessageSquare,
  more: MoreHorizontal,
  orders: ClipboardList,
  package: Package,
  pause: Pause,
  play: Play,
  edit: Pencil,
  refresh: RefreshCw,
  search: Search,
  tag: Tag,
  settings: Settings,
  cart: ShoppingCart,
  star: Star,
  store: Store,
  'triangle-alert': TriangleAlert,
  delete: Trash2,
  profile: User,
  wallet: Wallet,
  close: X,
  moon: Moon,
  sun: Sun,
  system: Monitor,
  minus: Minus,
  plus: Plus
} satisfies Record<string, LucideIcon>

export type UiIconName = keyof typeof iconMap

const props = withDefaults(defineProps<{
  name: UiIconName
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  label?: string
  strokeWidth?: number
}>(), {
  size: 'md',
  strokeWidth: 1.25
})

const sizeMap = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32
}

const icon = computed(() => iconMap[props.name])
const pixelSize = computed(() => sizeMap[props.size])
</script>

<template>
  <component
    :is="icon"
    :size="pixelSize"
    :stroke-width="strokeWidth"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  />
</template>
