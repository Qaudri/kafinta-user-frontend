<script setup lang="ts">
import { computed } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock3,
  Eye,
  EyeOff,
  Filter,
  Home,
  Image,
  LoaderCircle,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Monitor,
  Moon,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Star,
  TriangleAlert,
  Trash2,
  User,
  X,
  Sun,
  type LucideIcon
} from '@lucide/vue'

const iconMap = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  bell: Bell,
  camera: Camera,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'circle-check': CircleCheck,
  'circle-x': CircleX,
  clock: Clock3,
  eye: Eye,
  'eye-off': EyeOff,
  filter: Filter,
  home: Home,
  image: Image,
  loader: LoaderCircle,
  logout: LogOut,
  'map-pin': MapPin,
  menu: Menu,
  messages: MessageSquare,
  more: MoreHorizontal,
  edit: Pencil,
  refresh: RefreshCw,
  search: Search,
  settings: Settings,
  cart: ShoppingCart,
  star: Star,
  'triangle-alert': TriangleAlert,
  delete: Trash2,
  profile: User,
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
