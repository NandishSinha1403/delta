// The Android and iOS apps (Capacitor, 03-PRODUCTS.md §6). Everything native sits behind
// `isNative`, and the plugins are imported only there, so the web Pad's bundle and behaviour stay
// as they were. The native bridge puts `window.Capacitor` on the page before any script runs.

export const isNative =
  typeof window !== 'undefined' &&
  (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.() === true;

/** Where share links point from the app (its own origin is https://localhost or capacitor://localhost). */
export const PAD_URL = 'https://delta.nandish.dev/pad/';

/** Files bigger than this are not programs; the app refuses to open them. */
const MAX_OPEN_BYTES = 1_000_000;

/** A safe file name for the app's cache: no folders, no leading dots, nothing odd. */
export function safeFileName(name: string): string {
  return name.replace(/[^\w.\- ]/g, '_').replace(/^\.+/, '') || 'delta';
}

/** A tab name for a file the OS opened (iOS file:// or Android content:// URL); null if not `.delta` or `.jff`. */
export function openedName(url: string): string | null {
  let last = url;
  try {
    last = decodeURIComponent(url);
  } catch {
    // Keep the raw URL.
  }
  const file = last.split(/[/:]/).pop() ?? '';
  const match = /^(.+)\.(delta|jff)$/i.exec(file);
  return match ? `${match[1]}.${match[2]?.toLowerCase()}` : null;
}

/** A program the OS handed over: text, small, and no NUL bytes. */
export function isProgramText(text: string): boolean {
  return text.length <= MAX_OPEN_BYTES && !text.includes('\u0000');
}

/** Save or export: a download on the web; in the app, the share sheet (Save to Files, Drive, …). */
export async function saveFile(name: string, blob: Blob): Promise<void> {
  if (!isNative) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  // WebViews ignore <a download>, so write the file to the app's cache and share it from there.
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'),
    import('@capacitor/share'),
  ]);
  const { uri } = await Filesystem.writeFile({ path: safeFileName(name), data: await base64(blob), directory: Directory.Cache });
  await shareSheet({ files: [uri], title: name }, Share);
}

/** Share a link: the share sheet in the app; false on the web (the caller copies it instead). */
export async function shareUrl(url: string): Promise<boolean> {
  if (!isNative) return false;
  const { Share } = await import('@capacitor/share');
  await shareSheet({ url }, Share);
  return true;
}

type ShareApi = typeof import('@capacitor/share').Share;

async function shareSheet(options: Parameters<ShareApi['share']>[0], share: ShareApi): Promise<void> {
  try {
    await share.share(options);
  } catch (err) {
    // Closing the sheet without picking anything is not an error.
    if (!/cancel/i.test(String(err))) throw err;
  }
}

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

/** A light tap on run, and success/warning when a run accepts or rejects. Off with reduced motion. */
export function haptic(kind: 'run' | 'accept' | 'reject'): void {
  if (!isNative || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  void import('@capacitor/haptics')
    .then(({ Haptics, ImpactStyle, NotificationType }) =>
      kind === 'run'
        ? Haptics.impact({ style: ImpactStyle.Light })
        : Haptics.notification({ type: kind === 'accept' ? NotificationType.Success : NotificationType.Warning }),
    )
    .catch(() => {});
}

let listening = false;

/**
 * The OS opened the app with a URL: a Pad share link (its `#code=…` becomes this page's hash, which
 * App.tsx already listens for) or a `.delta` or JFLAP `.jff` file (opened in a tab).
 */
export async function listenForOpens(openFile: (name: string, source: string) => void): Promise<void> {
  // Once per page, even when React's StrictMode runs the effect twice.
  if (!isNative || listening) return;
  listening = true;
  const [{ App }, { Filesystem, Encoding }] = await Promise.all([
    import('@capacitor/app'),
    import('@capacitor/filesystem'),
  ]);
  const handle = async (url: string) => {
    if (url.startsWith(PAD_URL.slice(0, -1))) {
      const hash = new URL(url).hash;
      if (hash) window.location.hash = hash;
      return;
    }
    // Android content:// URLs often carry no file name; the text check below still applies.
    const name = openedName(url);
    if (!name && !url.startsWith('content:')) return;
    try {
      const { data } = await Filesystem.readFile({ path: url, encoding: Encoding.UTF8 });
      const text = typeof data === 'string' ? data : await data.text();
      // A nameless file is JFLAP if it is XML.
      if (isProgramText(text)) openFile(name ?? (text.trimStart().startsWith('<') ? 'opened.jff' : 'opened.delta'), text);
      else window.alert('Delta opens .delta programs and JFLAP .jff files only.');
    } catch {
      window.alert("Couldn't open that file.");
    }
  };
  await App.addListener('appUrlOpen', (e) => void handle(e.url));
  const launch = await App.getLaunchUrl();
  if (launch?.url) await handle(launch.url);
}
