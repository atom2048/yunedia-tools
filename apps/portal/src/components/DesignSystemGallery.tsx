import { useState } from "react";
import {
  Button,
  CopyButton,
  Dialog,
  Drawer,
  EmptyState,
  ErrorState,
  FileDropzone,
  Icon,
  IconButton,
  Input,
  Progress,
  Segmented,
  Select,
  Skeleton,
  SkeletonText,
  Spinner,
  Textarea,
  ToastProvider,
  iconNames,
  useToast,
} from "@yunedia/ui/react";

/**
 * Component Gallery island for /design-system (UI-1 proof page).
 * Every shared component in its states, live: the demos below are
 * the components themselves, not pictures of them. DOM behaviour
 * that the repo's node-only test setup cannot cover (Dialog focus
 * trap/restoration, CopyButton state transitions, Segmented arrow
 * keys, dropzone rejection) is exercised here in a real browser.
 */

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="ds-section">
      <h2>{title}</h2>
      {note ? <p className="yt-muted ds-note">{note}</p> : null}
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="ds-row">{children}</div>;
}

function ButtonsDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Row>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Delete</Button>
        <Button disabled>Disabled</Button>
      </Row>
      <Row>
        <Button variant="primary" size="sm">
          Small
        </Button>
        <Button variant="primary">Medium</Button>
        <Button variant="primary" size="lg">
          Large
        </Button>
        <Button variant="secondary">
          <Icon name="download" size={17} />
          <span>With icon</span>
        </Button>
        <Button
          variant="secondary"
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1600);
          }}
        >
          {loading ? "Working…" : "Start loading state"}
        </Button>
      </Row>
    </>
  );
}

function IconButtonsDemo() {
  const [fav, setFav] = useState(false);
  return (
    <Row>
      <IconButton icon="search" aria-label="Search" variant="secondary" />
      <IconButton icon="sliders" aria-label="Settings" />
      <IconButton
        icon={fav ? "star-filled" : "star"}
        aria-label="Toggle favourite"
        pressed={fav}
        onClick={() => setFav(!fav)}
      />
      <IconButton icon="trash" aria-label="Delete" variant="danger" />
      <IconButton icon="refresh" aria-label="Refresh while loading" loading />
      <IconButton icon="plus" aria-label="Add (disabled)" disabled />
    </Row>
  );
}

function IconsDemo() {
  return (
    <div className="ds-icon-grid">
      {iconNames.map((name) => (
        <span key={name} className="ds-icon-cell">
          <Icon name={name} size={22} />
          <span className="ds-icon-name">{name}</span>
        </span>
      ))}
    </div>
  );
}

function FieldsDemo() {
  return (
    <div className="ds-fields">
      <Input label="Tool name" placeholder="e.g. JSON Formatter" hint="Shown on the tool card." />
      <Input
        label="Slug"
        defaultValue="json-formatter"
        successText="This slug is available."
      />
      <Input
        label="Port"
        defaultValue="abc"
        error="Enter a number between 1 and 65535."
      />
      <Input label="API key (disabled)" placeholder="Unavailable" disabled />
      <Select label="Category" defaultValue="dev">
        <option value="dev">Developer tools</option>
        <option value="media">Media</option>
        <option value="study">Study</option>
      </Select>
      <Select label="Output format" error="Choose a format to continue.">
        <option value="">Select…</option>
        <option value="png">PNG</option>
        <option value="webp">WebP</option>
      </Select>
      <Textarea
        label="Notes"
        rows={4}
        placeholder="Anything to remember about this tool…"
        hint="Stored only in this browser."
      />
    </div>
  );
}

function SegmentedDemo() {
  const [mode, setMode] = useState("edit");
  const [theme, setTheme] = useState("system");
  return (
    <>
      <Row>
        <Segmented
          aria-label="Editor mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "edit", label: "Edit" },
            { value: "split", label: "Split" },
            { value: "preview", label: "Preview" },
            { value: "locked", label: "Locked", disabled: true },
          ]}
        />
        <span className="yt-muted">Mode: {mode}</span>
      </Row>
      <Row>
        <Segmented
          aria-label="Theme"
          size="sm"
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: "Light", icon: "sun" },
            { value: "dark", label: "Dark", icon: "moon" },
            { value: "system", label: "System", icon: "monitor" },
          ]}
        />
        <span className="yt-muted">Theme: {theme} (arrow keys move, RTL aware)</span>
      </Row>
    </>
  );
}

function OverlaysDemo() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <>
      <Row>
        <Button variant="primary" onClick={() => setDialogOpen(true)}>
          Open dialog
        </Button>
        <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
          Open drawer
        </Button>
      </Row>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Discard changes?"
        closeLabel="Close dialog"
      >
        <p>
          Focus starts inside this dialog, Tab cycles within it, Escape closes
          it, and focus returns to the button that opened it.
        </p>
        <Row>
          <Button variant="ghost" onClick={() => setDialogOpen(false)}>
            Keep editing
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setDialogOpen(false);
              toast({ title: "Changes discarded", variant: "info" });
            }}
          >
            Discard
          </Button>
        </Row>
      </Dialog>
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filters"
        closeLabel="Close filters"
      >
        <p className="yt-muted">
          A slide-over for secondary work. Same focus contract as the dialog.
        </p>
        <Input label="Contains text" placeholder="Filter…" />
        <Button variant="primary" onClick={() => setDrawerOpen(false)}>
          Apply filters
        </Button>
      </Drawer>
    </>
  );
}

function ToastsDemo() {
  const { toast } = useToast();
  const [deleted, setDeleted] = useState(false);
  return (
    <>
      <Row>
        <Button
          variant="secondary"
          onClick={() =>
            toast({ title: "Saved", description: "Your work is stored in this browser.", variant: "success" })
          }
        >
          Success toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: "Export failed",
              description: "The file was too large to encode. Split it and try again.",
              variant: "error",
            })
          }
        >
          Error toast
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast({ title: "Working offline", variant: "info" })}
        >
          Info toast
        </Button>
      </Row>
      <Row>
        {deleted ? (
          <span className="yt-muted">Item deleted.</span>
        ) : (
          <Button
            variant="danger"
            onClick={() => {
              setDeleted(true);
              toast({
                title: "Item deleted",
                variant: "info",
                action: { label: "Undo", onClick: () => setDeleted(false) },
              });
            }}
          >
            Delete item (Undo toast)
          </Button>
        )}
      </Row>
    </>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(40);
  const [indeterminate, setIndeterminate] = useState(false);
  return (
    <>
      <Progress
        label="Demo progress"
        value={value}
        indeterminate={indeterminate}
      />
      <Row>
        <Button size="sm" onClick={() => setValue(Math.max(0, value - 20))}>
          −20
        </Button>
        <Button size="sm" onClick={() => setValue(Math.min(100, value + 20))}>
          +20
        </Button>
        <span className="yt-muted">{indeterminate ? "indeterminate" : `${value}%`}</span>
        <label className="ds-check">
          <input
            type="checkbox"
            checked={indeterminate}
            onChange={(e) => setIndeterminate(e.target.checked)}
          />
          Indeterminate
        </label>
      </Row>
      <Row>
        <Spinner label="Loading demo" />
        <span className="yt-muted">Spinner with an audible label</span>
      </Row>
      <div className="ds-skeletons">
        <Skeleton width="55%" height={22} />
        <SkeletonText lines={3} />
      </div>
    </>
  );
}

function StatesDemo() {
  const [retries, setRetries] = useState(0);
  return (
    <div className="ds-states">
      <EmptyState
        icon="file"
        title="No files yet"
        description="Files you add appear here. Nothing leaves your device."
        action={<Button variant="primary">Add a file</Button>}
      />
      <ErrorState
        title="Could not load the model"
        description="The download was interrupted. Check your connection and try again — your settings are unchanged."
        retryLabel="Retry"
        onRetry={() => setRetries(retries + 1)}
      />
      {retries > 0 ? (
        <p className="yt-muted">Retry attempts: {retries}</p>
      ) : null}
    </div>
  );
}

function DropzoneDemo() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <FileDropzone
        label="Drop text files here, or click to choose"
        hint="Accepts .txt, .md, .csv — demo rejects files over 64 KB"
        accept=".txt,.md,.csv"
        onFiles={(accepted) =>
          setFiles((current) => [...current, ...accepted])
        }
        validate={(file) =>
          file.size > 64_000 ? "File is larger than 64 KB (demo limit)" : null
        }
      />
      {files.length > 0 ? (
        <ul className="ds-file-list">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`}>
              <Icon name="file" size={16} />
              <span>
                {file.name} — {file.size.toLocaleString()} bytes
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export default function DesignSystemGallery() {
  return (
    <ToastProvider closeLabel="Dismiss notification">
      <Section title="Buttons" note="Primary is the one completing action per view; the gradient lives there and on selected states only.">
        <ButtonsDemo />
      </Section>
      <Section title="Icon buttons" note="An icon-only control always carries an aria-label; toggles expose aria-pressed.">
        <IconButtonsDemo />
      </Section>
      <Section title="Icons" note="Original stroke set, 24 viewBox, currentColor. Replaces emoji chrome (audit F4).">
        <IconsDemo />
      </Section>
      <Section title="Copy button" note="One shared implementation: copy becomes a check plus the copied label for ~1.6s; failure changes nothing.">
        <Row>
          <CopyButton
            text="https://tools.yunedia.com/"
            label="Copy portal URL"
            copiedLabel="Copied"
          />
          <CopyButton
            getText={() => new Date().toISOString()}
            label="Copy current time"
            copiedLabel="Copied"
            variant="ghost"
          />
        </Row>
      </Section>
      <Section title="Fields" note="Label, hint, error and success are wired with aria-describedby / aria-invalid; state is never colour alone.">
        <FieldsDemo />
      </Section>
      <Section title="Segmented" note="The single mode-switch control: tablist semantics, roving tabindex, arrow/Home/End keys.">
        <SegmentedDemo />
      </Section>
      <Section title="Dialog & drawer" note="Focus trap, Escape to close, focus restored to the opener, body scroll locked.">
        <OverlaysDemo />
      </Section>
      <Section title="Toasts" note="aria-live announcements, icon + text per variant, Undo rides the action slot. Hover or focus pauses auto-dismiss.">
        <ToastsDemo />
      </Section>
      <Section title="Progress, spinner, skeleton" note="Determinate shows a measured value; indeterminate never invents a percentage.">
        <ProgressDemo />
      </Section>
      <Section title="Empty & error states" note="Errors state cause and remedy, and keep the retry path in place.">
        <StatesDemo />
      </Section>
      <Section title="File dropzone" note="Drag, click and keyboard all work; rejected files are named, never silently dropped.">
        <DropzoneDemo />
      </Section>
    </ToastProvider>
  );
}
