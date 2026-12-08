export { cn } from "./lib/utils";
export {
  applyMotionMode,
  isReducedMotionActive,
  readMotionMode,
  resolveMotionPreference,
  useEffectiveReducedMotion,
} from "./lib/motion-preference";

export {
  AudioBar,
  AUDIO_PLAYBACK_RATES,
  type AudioBarProps,
  type AudioPlaybackRate,
} from "./components/audio-bar";
export { Button, buttonVariants, type ButtonProps } from "./components/button";
export { Badge, badgeVariants, type BadgeProps } from "./components/badge";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/card";
export {
  Tabs,
  TabsList,
  TabsIndicator,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  type TabsListProps,
} from "./components/tabs";
export {
  CollapsibleCard,
  type CollapsibleCardProps,
} from "./components/collapsible-card";
export {
  MotionProvider,
  useMotionPreference,
  type MotionMode,
  type MotionPreferenceContextValue,
  type MotionProviderProps,
} from "./components/motion-provider";
export {
  ThemeToggle,
  type LumetryTheme,
  type ThemeToggleProps,
} from "./components/theme-toggle";
export {
  SlidingNumber,
  type SlidingNumberProps,
} from "./components/sliding-number";
export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  ConfirmDialog,
  type DialogContentProps,
  type ConfirmDialogProps,
  type ConfirmDialogStep,
} from "./components/dialog";

export { OtpInput, type OtpInputProps } from "./components/otp-input";
export {
  FloatingDock,
  type FloatingDockItem,
  type FloatingDockProps,
} from "./components/floating-dock";
export {
  SelectionPopover,
  type SelectionPopoverInfo,
  type SelectionPopoverProps,
} from "./components/selection-popover";
export {
  RadialMenu,
  RadialMenuArea,
  computeRadialItemPosition,
  resolveRadialSelection,
  type RadialMenuAreaProps,
  type RadialMenuItem,
  type RadialMenuProps,
  type RadialPoint,
  type RadialSelectionResult,
  type ResolveRadialSelectionOptions,
} from "./components/radial-menu";

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectContentProps,
  type SelectTriggerProps,
} from "./components/select";
export { Input, type InputProps } from "./components/input";
export {
  SearchBox,
  type SearchBoxItem,
  type SearchBoxProps,
} from "./components/search-box";
export { Textarea, type TextareaProps } from "./components/textarea";
export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  InlineMessage,
  useDeferredValidation,
  type DeferredValidationState,
  type FieldLabelProps,
  type InlineMessageProps,
  type InlineMessageTone,
  type UseDeferredValidationOptions,
  type ValidationMode,
} from "./components/field";
export { Switch, type SwitchProps } from "./components/switch";
export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
  type PopoverSide,
} from "./components/popover";
export {
  PhoneInput,
  DEFAULT_PHONE_COUNTRY_RULES,
  formatPhoneMask,
  matchPhoneCountryByDigits,
  parsePhoneNumber,
  validatePhoneNumber,
  type PhoneCountryRule,
  type PhoneInputProps,
  type PhoneMaskResult,
  type PhoneValidationResult,
} from "./components/phone-input";
export {
  PasswordChecklist,
  DEFAULT_PASSWORD_RULES,
  type PasswordChecklistProps,
  type PasswordRule,
} from "./components/password-checklist";
export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  type TooltipContentProps,
  type TooltipSide,
} from "./components/tooltip";
export {
  DEFAULT_MAX_TOASTS,
  MAX_TOASTS,
  MIN_TOASTS,
  ToastProvider,
  clampMaxToasts,
  clearToasts,
  createToastStore,
  dismissToast,
  pauseAllToastTimers,
  pauseToastTimer,
  resetToastTimer,
  resumeAllToastTimers,
  toast,
  type ToastEntry,
  type ToastOptions,
  type ToastPosition,
  type ToastProviderProps,
  type ToastStore,
  type ToastTone,
  type ToastUndoOption,
} from "./components/toast";
export {
  Tour,
  computeTourCardPosition,
  type TourPlacement,
  type TourProps,
  type TourRect,
  type TourStep,
} from "./components/tour";
export {
  DynamicWordSlot,
  type DynamicWordSlotProps,
} from "./components/dynamic-word-slot";
export {
  ElasticCursor,
  type ElasticCursorProps,
} from "./components/elastic-cursor";
export {
  OverlayScrollbar,
  type OverlayScrollbarProps,
} from "./components/overlay-scrollbar";
export {
  DirectoryNav,
  useScrollSpy,
  type DirectoryNavItem,
  type DirectoryNavProps,
  type UseScrollSpyOptions,
} from "./components/directory-nav";
export {
  TableOfContents,
  type TableOfContentsProps,
} from "./components/table-of-contents";
export {
  ShowcaseCard,
  ShowcaseControlGroup,
  type ShowcaseCardProps,
  type ShowcaseControlGroupProps,
} from "./components/showcase-card";
