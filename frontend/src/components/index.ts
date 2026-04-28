/**
 * Shared Components Barrel Export
 */

// Core UI Components
export { Icon, type IconProps, type IconName } from './Icon';
export { Button, type ButtonProps } from './Button';
export { Input, type InputProps } from './Input';
export { Header, type HeaderProps } from './Header';
export { BottomNav, type BottomNavProps, type TabId, type ReaderTabId, type AuthorTabId } from './BottomNav';

// Content Components
export { BookCard, type BookCardProps, type Book as BookData } from './BookCard';
export { MenuItem, type MenuItemProps } from './MenuItem';

// Feedback Components
export { Loading, type LoadingProps } from './Loading';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { default as Toast } from './Toast';

// Keep the existing FilePicker
export { default as FilePicker } from './FilePicker';

// Modals
export { UploadOptionsModal, type UploadOptionsModalProps } from './UploadOptionsModal';
export { default as ErrorModal, type ErrorModalProps } from './ErrorModal';

// Re-export lucide icons for convenience (directly from lucide-react-native)
export {
  Menu,
  Search,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  BookOpen,
  Clock,
  Home,
  ShoppingCart,
  User,
  Heart,
  Upload,
  Bell,
  CreditCard,
  Trash2,
  LogOut,
  Timer,
  Book,
  Plus,
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  Phone,
  Check,
  Calendar,
  ArrowUpRight,
  ArrowLeft,
  Headphones,
  Edit,
  Settings,
  HelpCircle,
  Info,
  AlertCircle,
  CheckCircle,
  XCircle,
  Star,
  Filter,
  MoreVertical,
  MoreHorizontal,
  Download,
  Share,
} from 'lucide-react-native';
