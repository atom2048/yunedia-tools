/**
 * @yunedia/ui — shared React component layer (UI-1).
 *
 * Import from "@yunedia/ui/react". Importing this barrel also
 * pulls in the component stylesheet (tokens come from
 * "@yunedia/ui/global.css", which the app's layout already loads).
 * Every component composes the design tokens; none of them reads
 * app-specific state, so the same component behaves identically
 * on every subdomain (DESIGN_PRINCIPLES.md §4).
 */
import "./components.css";

export { Icon, iconNames, iconPathData } from "./Icon";
export type { IconName, IconProps } from "./Icon";

export { Button } from "./Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./Button";

export { IconButton } from "./IconButton";
export type { IconButtonProps } from "./IconButton";

export { CopyButton, copyTextToClipboard } from "./CopyButton";
export type { CopyButtonProps } from "./CopyButton";

export { ShareLinkButton } from "./ShareLinkButton";
export type { ShareLinkButtonProps } from "./ShareLinkButton";

export { Input } from "./Input";
export type { InputProps } from "./Input";

export { Textarea } from "./Textarea";
export type { TextareaProps } from "./Textarea";

export { Select } from "./Select";
export type { SelectProps } from "./Select";

export { Segmented, segmentedIndexFromKey } from "./Segmented";
export type { SegmentedProps, SegmentedOption } from "./Segmented";

export {
  Dialog,
  useOverlayFocus,
  useExitPresence,
  OVERLAY_EXIT_MS,
} from "./Dialog";
export type { DialogProps } from "./Dialog";

export { Drawer } from "./Drawer";
export type { DrawerProps } from "./Drawer";

export { ToastProvider, useToast } from "./Toast";
export type { ToastOptions, ToastAction, ToastVariant, ToastProviderProps } from "./Toast";

export { Progress } from "./Progress";
export type { ProgressProps } from "./Progress";

export { Spinner } from "./Spinner";
export type { SpinnerProps } from "./Spinner";

export { Skeleton, SkeletonText } from "./Skeleton";
export type { SkeletonProps, SkeletonTextProps } from "./Skeleton";

export { EmptyState } from "./EmptyState";
export type { EmptyStateProps } from "./EmptyState";

export { ErrorState } from "./ErrorState";
export type { ErrorStateProps } from "./ErrorState";

export { FileDropzone, fileMatchesAccept } from "./FileDropzone";
export type { FileDropzoneProps } from "./FileDropzone";
