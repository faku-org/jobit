/**
 * Los íconos de la app: RuneIcons (`runeicons-react`), el set de la casa.
 *
 * Un ícono de Rune solo acepta `size` y pinta en `currentColor`; no recibe
 * `className` ni `aria-*`. Acá cada uno se envuelve en un `<span aria-hidden>`
 * que sí los recibe, así los componentes siguen escribiendo
 * `<Check aria-hidden className="size-4 text-brand" />` y el tamaño, el color,
 * la animación y la posición van en el envoltorio. El SVG llena el span.
 *
 * Los nombres son los que usa JobIt. Donde Rune no tiene ese dibujo, el más
 * cercano queda anotado al lado. Ningún componente importa `runeicons-react`
 * directo: un ícono nuevo se agrega acá.
 */
import type { FC } from 'react'
import * as Rune from 'runeicons-react'

export interface IconProps {
  className?: string
  /** Los íconos son decorativos: el nombre lo lleva el botón o el texto. */
  'aria-hidden'?: boolean | 'true' | 'false'
}

export type IconComponent = FC<IconProps>

/** Sin clase de tamaño queda en 24 px, como venía. */
const SIZED = /(^|\s)(size|w|h)-/
/** Sin clase de display queda en bloque, como el SVG con el preflight. */
const DISPLAYED =
  /(^|\s)(block|inline|inline-block|inline-flex|flex|grid|hidden|contents)(\s|$)/

export function iconClass(className = ''): string {
  return [
    SIZED.test(className) ? '' : 'size-6',
    DISPLAYED.test(className) ? '' : 'block',
    'shrink-0 [&>svg]:size-full',
    /(^|\s)fill-current(\s|$)/.test(className) ? '[&_path]:fill-current' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

function wrap(Glyph: FC<{ size?: number }>, name: string): IconComponent {
  const Wrapped: IconComponent = ({ className }) => (
    <span aria-hidden className={iconClass(className)}>
      <Glyph />
    </span>
  )
  Wrapped.displayName = name
  return Wrapped
}

export const Activity = wrap(Rune.Activity, 'Activity')
export const Archive = wrap(Rune.Archive, 'Archive')
export const ArrowDown = wrap(Rune.ArrowDown, 'ArrowDown')
export const ArrowDownRight = wrap(Rune.ArrowDownRight, 'ArrowDownRight')
export const ArrowLeft = wrap(Rune.ArrowLeft, 'ArrowLeft')
export const ArrowRight = wrap(Rune.ArrowRight, 'ArrowRight')
export const ArrowUp = wrap(Rune.ArrowUp, 'ArrowUp')
export const ArrowUpRight = wrap(Rune.ArrowUpRight, 'ArrowUpRight')
/** Rune no tiene arroba: el sobre. */
export const AtSign = wrap(Rune.Mail, 'AtSign')
/** Rune no tiene sello: el círculo con tilde. */
export const BadgeCheck = wrap(Rune.CircleCheck, 'BadgeCheck')
/** Rune no tiene prohibido: el círculo con cruz. */
export const Ban = wrap(Rune.CircleX, 'Ban')
/** Rune no tiene billete: el signo de pesos. */
export const Banknote = wrap(Rune.DollarSign, 'Banknote')
/** Rune no tiene campana: la bandeja de entrada. */
export const Bell = wrap(Rune.Inbox, 'Bell')
export const BellOff = wrap(Rune.BellOff, 'BellOff')
/** Rune no tiene campana: el globo con aviso. */
export const BellRing = wrap(Rune.MessageCircleWarning, 'BellRing')
export const Bookmark = wrap(Rune.Bookmark, 'Bookmark')
export const BookOpen = wrap(Rune.Library, 'BookOpen')
/** Rune no tiene cerebro: las chispas. */
export const Brain = wrap(Rune.Sparkles, 'Brain')
/** Rune no tiene maletín: la bolsa con asa. */
export const Briefcase = wrap(Rune.ShoppingBag, 'Briefcase')
/** Rune no tiene edificio: la casa. */
export const Building2 = wrap(Rune.House, 'Building2')
/** Rune no tiene ómnibus: el camión. */
export const Bus = wrap(Rune.Truck, 'Bus')
/** Rune no tiene calculadora: la grilla de 2 × 2. */
export const Calculator = wrap(Rune.Grid2x2, 'Calculator')
export const CalendarArrowDown = wrap(Rune.Calendar, 'CalendarArrowDown')
export const CalendarClock = wrap(Rune.Calendar, 'CalendarClock')
export const CalendarPlus = wrap(Rune.Calendar, 'CalendarPlus')
export const CalendarRange = wrap(Rune.Calendar, 'CalendarRange')
export const Camera = wrap(Rune.Camera, 'Camera')
/** Rune no tiene auto: el camión. */
export const Car = wrap(Rune.Truck, 'Car')
export const ChartColumn = wrap(Rune.ChartBar, 'ChartColumn')
export const Check = wrap(Rune.Check, 'Check')
export const CheckCheck = wrap(Rune.CircleCheck, 'CheckCheck')
export const ChevronDown = wrap(Rune.ChevronDown, 'ChevronDown')
export const ChevronRight = wrap(Rune.ChevronRight, 'ChevronRight')
export const CircleHelp = wrap(Rune.CircleQuestionMark, 'CircleHelp')
export const Clapperboard = wrap(Rune.Clapperboard, 'Clapperboard')
export const ClipboardCheck = wrap(Rune.SquareCheck, 'ClipboardCheck')
export const ClipboardList = wrap(Rune.ClipboardList, 'ClipboardList')
export const Clock3 = wrap(Rune.Clock, 'Clock3')
export const Code2 = wrap(Rune.Code, 'Code2')
export const Compass = wrap(Rune.Compass, 'Compass')
export const Copy = wrap(Rune.Copy, 'Copy')
export const Download = wrap(Rune.ArrowDownToLine, 'Download')
export const ExternalLink = wrap(Rune.SquareArrowOutUpRight, 'ExternalLink')
export const Eye = wrap(Rune.Eye, 'Eye')
export const EyeOff = wrap(Rune.EyeOff, 'EyeOff')
export const FileText = wrap(Rune.FileText, 'FileText')
export const Flag = wrap(Rune.Flag, 'Flag')
export const Focus = wrap(Rune.CircleDot, 'Focus')
export const FolderGit2 = wrap(Rune.Folder, 'FolderGit2')
/** Rune no tiene pisadas: las flechas de mover. */
export const Footprints = wrap(Rune.Move, 'Footprints')
/** Rune no tiene velocímetro: la línea de actividad. */
export const Gauge = wrap(Rune.Activity, 'Gauge')
export const GitBranch = wrap(Rune.GitBranch, 'GitBranch')
export const GitCompareArrows = wrap(Rune.ArrowLeftRight, 'GitCompareArrows')
export const Globe = wrap(Rune.Globe, 'Globe')
/** Rune no tiene birrete: el libro con marcador. */
export const GraduationCap = wrap(Rune.BookBookmark, 'GraduationCap')
export const Heart = wrap(Rune.Heart, 'Heart')
export const HelpCircle = wrap(Rune.CircleQuestionMark, 'HelpCircle')
export const Hourglass = wrap(Rune.Clock, 'Hourglass')
export const Image = wrap(Rune.Image, 'Image')
export const ImagePlus = wrap(Rune.ImagePlus, 'ImagePlus')
export const Inbox = wrap(Rune.Inbox, 'Inbox')
export const Info = wrap(Rune.Info, 'Info')
/** Rune no tiene llave: el candado. */
export const KeyRound = wrap(Rune.Lock, 'KeyRound')
export const Landmark = wrap(Rune.Library, 'Landmark')
export const Laptop = wrap(Rune.Laptop, 'Laptop')
export const Layers = wrap(Rune.Layers2, 'Layers')
export const LayoutList = wrap(Rune.ClipboardList, 'LayoutList')
/** Rune no tiene lamparita: el círculo de información. */
export const Lightbulb = wrap(Rune.Info, 'Lightbulb')
export const LineChart = wrap(Rune.ChartLine, 'LineChart')
export const Link2 = wrap(Rune.Link2, 'Link2')
export const ListChecks = wrap(Rune.ClipboardList, 'ListChecks')
export const ListFilter = wrap(Rune.ListFilter, 'ListFilter')
export const ListOrdered = wrap(Rune.ClipboardList, 'ListOrdered')
/** Rune no tiene ruedita de carga: la flecha que gira, con `animate-spin`. */
export const Loader2 = wrap(Rune.RotateCw, 'Loader2')
export const Lock = wrap(Rune.Lock, 'Lock')
export const LockKeyhole = wrap(Rune.Lock, 'LockKeyhole')
export const LogOut = wrap(Rune.LogOut, 'LogOut')
export const Mail = wrap(Rune.Mail, 'Mail')
export const MailCheck = wrap(Rune.MailCheck, 'MailCheck')
export const MapPin = wrap(Rune.MapPin, 'MapPin')
export const Maximize2 = wrap(Rune.SquareArrowUpRight, 'Maximize2')
export const Menu = wrap(Rune.Menu, 'Menu')
/** Rune no tiene megáfono: el parlante. */
export const Megaphone = wrap(Rune.Volume2, 'Megaphone')
export const MessageCircle = wrap(Rune.MessageCircle, 'MessageCircle')
export const MessageCircleQuestion = wrap(
  Rune.CircleQuestionMark,
  'MessageCircleQuestion',
)
export const MessageSquare = wrap(Rune.MessageSquare, 'MessageSquare')
export const MessageSquarePlus = wrap(Rune.MessageSquare, 'MessageSquarePlus')
export const MessageSquareText = wrap(
  Rune.MessageSquareText,
  'MessageSquareText',
)
export const Mic = wrap(Rune.Mic, 'Mic')
export const Minus = wrap(Rune.Minus, 'Minus')
export const Monitor = wrap(Rune.Tv, 'Monitor')
export const Moon = wrap(Rune.Moon, 'Moon')
export const MousePointerClick = wrap(Rune.Pointer, 'MousePointerClick')
/** Rune no tiene nota musical: el parlante. */
export const Music = wrap(Rune.Volume1, 'Music')
export const Newspaper = wrap(Rune.FileText, 'Newspaper')
export const NotebookPen = wrap(Rune.FilePenLine, 'NotebookPen')
/** Rune no tiene paleta: el compás de dibujo. */
export const Palette = wrap(Rune.DraftingCompass, 'Palette')
export const Paperclip = wrap(Rune.Paperclip, 'Paperclip')
export const Pause = wrap(Rune.Pause, 'Pause')
export const Pencil = wrap(Rune.Pencil, 'Pencil')
export const PenTool = wrap(Rune.Pencil, 'PenTool')
export const Phone = wrap(Rune.Phone, 'Phone')
export const Play = wrap(Rune.Play, 'Play')
/** Rune no tiene enchufe: la pieza de rompecabezas. */
export const Plug = wrap(Rune.Puzzle, 'Plug')
export const Plus = wrap(Rune.Plus, 'Plus')
export const Printer = wrap(Rune.Printer, 'Printer')
/** Rune no tiene QR: la grilla de 3 × 3. */
export const QrCode = wrap(Rune.Grid3x3, 'QrCode')
export const RefreshCw = wrap(Rune.RefreshCw, 'RefreshCw')
export const RotateCcw = wrap(Rune.RotateCcw, 'RotateCcw')
export const Save = wrap(Rune.Save, 'Save')
export const Search = wrap(Rune.Search, 'Search')
export const SearchX = wrap(Rune.Search, 'SearchX')
export const Send = wrap(Rune.Send, 'Send')
export const SendHorizontal = wrap(Rune.Send, 'SendHorizontal')
export const Share2 = wrap(Rune.Share2, 'Share2')
export const ShieldAlert = wrap(Rune.ShieldX, 'ShieldAlert')
export const ShieldCheck = wrap(Rune.ShieldCheck, 'ShieldCheck')
export const ShieldOff = wrap(Rune.ShieldX, 'ShieldOff')
export const Shuffle = wrap(Rune.Repeat, 'Shuffle')
export const SlidersHorizontal = wrap(
  Rune.SlidersHorizontal,
  'SlidersHorizontal',
)
export const Smartphone = wrap(Rune.Tablet, 'Smartphone')
export const Sparkles = wrap(Rune.Sparkles, 'Sparkles')
export const Star = wrap(Rune.Star, 'Star')
export const Sun = wrap(Rune.Sun, 'Sun')
export const Tablet = wrap(Rune.Tablet, 'Tablet')
export const Tag = wrap(Rune.Tag, 'Tag')
export const Target = wrap(Rune.CircleDot, 'Target')
export const Trash2 = wrap(Rune.Trash2, 'Trash2')
export const TrendingUp = wrap(Rune.TrendingUp, 'TrendingUp')
export const TriangleAlert = wrap(Rune.TriangleAlert, 'TriangleAlert')
export const Undo2 = wrap(Rune.RotateCcw, 'Undo2')
export const Unlink = wrap(Rune.Scissors, 'Unlink')
export const Upload = wrap(Rune.ArrowUpFromLine, 'Upload')
export const UserMinus = wrap(Rune.UserMinus, 'UserMinus')
export const UserPlus = wrap(Rune.UserPlus, 'UserPlus')
export const UserRound = wrap(Rune.CircleUser, 'UserRound')
export const Users = wrap(Rune.Users, 'Users')
export const Video = wrap(Rune.Video, 'Video')
export const Wallet = wrap(Rune.Wallet, 'Wallet')
export const WifiOff = wrap(Rune.WifiLow, 'WifiOff')
/** Rune no tiene llave inglesa: los ajustes. */
export const Wrench = wrap(Rune.Settings2, 'Wrench')
export const X = wrap(Rune.X, 'X')
