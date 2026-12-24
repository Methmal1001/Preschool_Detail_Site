<script setup>
import {
  ArrowLeft, ArrowRight, ArrowUpDown, ArrowUp, ArrowDown, Award, Baby, Bell, BookOpen, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, CircleX, ClipboardList,
  Clock, Eye, EyeOff, FileText, Flower2, GraduationCap, Hand, Heart, House, Images, Inbox, Info, LayoutDashboard, LogOut, Mail, MapPin, Megaphone, Menu, MessageCircle, Moon, Music, Palette,
  PartyPopper, Pencil, Phone, Play, Plus, Quote, School, Search, Send, Settings, ShieldCheck, Shapes, Sparkles, Sprout, Star, Sun, Trash2, Trees, Upload, User, UserCog, Users, Utensils, X, Hourglass, PenLine, Newspaper, Image, ClipboardCheck, ListChecks, PiggyBank, Languages, Puzzle, Volume2, RotateCcw, Eraser, Download, Trophy, Brush, Hash, Clapperboard, Lightbulb, SpellCheck, LayoutGrid, Undo2
} from '@lucide/vue'

const props = defineProps({ name: { type: String, required: true }, size: { type: [Number, String], default: 20 } })
const icons = {
  ArrowLeft, ArrowRight, ArrowUpDown, ArrowUp, ArrowDown, Award, Baby, Bell, BookOpen, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, CircleX, ClipboardList,
  Clock, Eye, EyeOff, FileText, Flower2, GraduationCap, Hand, Heart, House, Images, Inbox, Info, LayoutDashboard, LogOut, Mail, MapPin, Megaphone, Menu, MessageCircle, Moon, Music, Palette,
  PartyPopper, Pencil, Phone, Play, Plus, Quote, School, Search, Send, Settings, ShieldCheck, Shapes, Sparkles, Sprout, Star, Sun, Trash2, Trees, Upload, User, UserCog, Users, Utensils, X, Hourglass, PenLine, Newspaper, Image, ClipboardCheck, ListChecks, PiggyBank, Languages, Puzzle, Volume2, RotateCcw, Eraser, Download, Trophy, Brush, Hash, Clapperboard, Lightbulb, SpellCheck, LayoutGrid, Undo2
}
const icon = computed(() => icons[props.name] || Shapes)
</script>

<template>
  <component :is="icon" :size="size" :stroke-width="2.1" class="shrink-0" aria-hidden="true" />
</template>
