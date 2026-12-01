import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Bot,
  Brain,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Grid2x2,
  HelpCircle,
  KeyRound,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  Presentation,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  UserCheck,
  Workflow,
  Zap,
  createElement,
} from 'lucide';

const ICON_MAP = {
  activity: Activity,
  alert: AlertTriangle,
  arrowRight: ArrowRight,
  arrowLeft: ArrowLeft,
  book: BookOpen,
  bot: Bot,
  brain: Brain,
  brainCircuit: BrainCircuit,
  check: CheckCircle2,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  clock: Clock,
  code: Code2,
  cpu: Cpu,
  database: Database,
  fileText: FileText,
  gitBranch: GitBranch,
  grid: Grid2x2,
  help: HelpCircle,
  key: KeyRound,
  layers: Layers,
  lock: Lock,
  maximize: Maximize2,
  minimize: Minimize2,
  play: Play,
  presentation: Presentation,
  printer: Printer,
  refresh: RefreshCw,
  reset: RotateCcw,
  search: Search,
  send: Send,
  server: Server,
  shield: ShieldCheck,
  sparkles: Sparkles,
  terminal: Terminal,
  trash: Trash2,
  userCheck: UserCheck,
  workflow: Workflow,
  zap: Zap,
} as const;

export type IconName = keyof typeof ICON_MAP;

export function createIconElement(name: IconName, size = 16, className = ''): SVGElement {
  const iconNode = ICON_MAP[name];
  const attrs: Record<string, string | number> = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  };
  if (className) {
    attrs.class = className;
  }
  return createElement(['svg', attrs, iconNode]);
}

export function iconSvgString(name: IconName, size = 16, className = ''): string {
  const el = createIconElement(name, size, className);
  return el.outerHTML;
}
