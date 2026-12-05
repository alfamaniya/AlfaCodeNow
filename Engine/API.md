# AlfaCodeNow Engine API
# مستندات API موتور AlfaCodeNow

This document describes the public API currently exported by `Engine/src/main.js`.
این سند توابع عمومی فعلی را که از فایل `Engine/src/main.js` صادر می‌شوند توضیح می‌دهد.

> This is a description of the current implementation, not a promise that missing features exist.
> این مستند فقط وضعیت فعلی پیاده‌سازی را توضیح می‌دهد و به معنی وجود قابلیت‌های پیاده‌سازی‌نشده نیست.

## 1. Editor creation and configuration
## ۱. ساخت و تنظیم ویرایشگر

### `createEditor(options)`

- **Arguments / ورودی‌ها:** `options` object:
  - `parent` — required DOM element.
  - `doc` — initial text; defaults to `""`.
  - `language` — `"html"`, `"css"`, `"javascript"`, or alias `"js"`; defaults to `"html"`.
  - `theme` — `"light"` or `"dark"`; defaults to `"dark"`. Other values are rejected.
  - `extensions` — optional array of CodeMirror extensions.
- **Returns / خروجی:** CodeMirror `EditorView`.
- **Errors / خطاها:** throws if `parent` is missing, `extensions` is not an array, or the language or theme is unsupported. These checks occur before the `EditorView` is allocated.
- **Notes / نکته:** enables `basicSetup` and line wrapping. Language and theme are installed through separate Compartments.

### `setLanguage(view, language)`

- **Arguments / ورودی‌ها:** an EditorView created by this Engine, and a supported language key.
- **Returns / خروجی:** `undefined`; dispatches a compartment reconfiguration.
- **Errors / خطاها:** throws if the view is not registered by `createEditor`, or if the language is unsupported.
- **Notes / نکته:** reconfigures syntax support without recreating the EditorView.

### `setTheme(view, theme)`

- **Arguments / ورودی‌ها:** an Engine-created EditorView and a theme value.
- **Returns / خروجی:** `undefined`; dispatches a compartment reconfiguration.
- **Errors / خطاها:** throws if the view is not registered by `createEditor`.
- **Notes / نکته:** only `"light"` and `"dark"` are accepted. Unsupported theme values are rejected.

## 2. Document content
## ۲. محتوای سند

### `createDocumentState(view, options = {})`

- **Arguments / ورودی‌ها:** an EditorView created by this Engine and an optional options object:
  - `doc` — initial document text; defaults to an empty string.
  - `language` — optional supported language; defaults to the active document's language.
  - `theme` — optional theme; defaults to the active document's theme.
- **Returns / خروجی:** a new CodeMirror `EditorState` independent from the active document.
- **Behavior / رفتار:** each state has its own document content, selection, and undo history. It is associated with the EditorView that created it and cannot be installed in another Engine editor.
- **Notes / نکته:** the new state uses the editor's configured extensions. Scroll position is not part of EditorState and must be stored separately by the document manager.

### `getDocumentState(view)`

- **Arguments / ورودی‌ها:** an EditorView created by this Engine.
- **Returns / خروجی:** the currently active CodeMirror `EditorState`.
- **Errors / خطاها:** throws if the view was not created by this Engine.

### `setDocumentState(view, state)`

- **Arguments / ورودی‌ها:** an Engine-created EditorView and a document state previously created for that same view.
- **Returns / خروجی:** `undefined`; activates the supplied state without recreating the EditorView.
- **Behavior / رفتار:** restores that document's content, selection, and undo history. Its language and theme configuration are restored with the state.
- **Errors / خطاها:** throws if the view is not managed by this Engine or the state belongs to another view.

### `onChange(view, callback)`

- **Arguments / ورودی‌ها:** an Engine-created EditorView and a callback function.
- **Callback / تابع فراخوانی:** `callback(value, view, update)`; `value` is the latest complete document string, `view` is the EditorView, and `update` is the CodeMirror ViewUpdate.
- **Returns / خروجی:** an unsubscribe function. Calling it stops future notifications. Calling it more than once is safe.
- **Behavior / رفتار:** called only when the document changes; selection-only, focus, theme, and language changes do not trigger it. Each subscription is independent, including repeated subscriptions using the same callback.
- **Errors / خطاها:** throws if the view was not created by this Engine or if callback is not a function.
- **Notes / نکته:** callback errors are logged to the console and do not interrupt the editor update.

### `getSelection(view)` and `setSelection(view, selection)`

- **getSelection:** returns the active CodeMirror selection in JSON-serializable form, including all ranges and the primary range index.
- **setSelection:** accepts that serialized value or a cursor/range object such as `{ anchor: 4, head: 8 }`; rejects malformed selections and offsets outside the current document.
- Both require an active Engine-owned EditorView.

### `setLanguage(view, language)` and `setTheme(view, theme)`

- Both require an active Engine-owned EditorView.
- Unsupported language or theme values are rejected rather than silently leaving the editor in an unexpected state.
- Editor creation validates the requested language, theme, and extensions collection before allocating the EditorView.

### `focusEditor(view)` and `scrollToPosition(view, position, options = {})`

- **focusEditor:** moves keyboard focus to an active Engine-owned editor.
- **scrollToPosition:** scrolls a valid zero-based document offset into view without changing the selection. Vertical alignment accepts `start`, `center`, or `end`; horizontal alignment accepts `start`, `nearest`, or `end`.
- Invalid offsets and destroyed/unmanaged editors are rejected.

### `destroyEditor(view)`

- Releases an active Engine-owned EditorView and clears its change subscriptions.
- Calling it for an unmanaged or already destroyed view throws a `TypeError`. Unsubscribe functions already returned by `onChange` remain safe to call.

### `getValue(view)`

- **Arguments / ورودی‌ها:** an EditorView.
- **Returns / خروجی:** the complete document as a string.
- **Errors / خطاها:** requires an active `EditorView` created by this Engine; unmanaged or destroyed views are rejected.

### `setValue(view, value)`

- **Arguments / ورودی‌ها:** an EditorView and a value converted to a string (`null`/ `undefined` become an empty string).
- **Returns / خروجی:** `undefined`; replaces the full document using a CodeMirror transaction.
- **Errors / خطاها:** requires an active `EditorView` created by this Engine; unmanaged or destroyed views are rejected. The supplied value is converted to a string, with `null` and `undefined` becoming an empty string.
- **Notes / نکته:** this is a document edit, so it participates in the editor's transaction/history behavior.

## 3. Undo and Redo
## ۳. بازگردانی و انجام دوباره تغییرات

### `undo(view)` and `redo(view)`

- Run the CodeMirror undo or redo command on the active document and return whether a history operation was performed.
- The history belongs to the active `EditorState`; switching document states restores each document's independent undo and redo history.
- Both functions require an active Engine-owned EditorView.

### `canUndo(view)` and `canRedo(view)`

- Return `true` when the active document has an available undo or redo operation, otherwise return `false`.
- These functions are intended for updating toolbar button availability after edits and document switches.
- Both functions require an active Engine-owned EditorView.

### `onUpdate(view, callback)`

- Subscribes to editor state updates, including document edits, undo/redo operations, and document-state switches.
- The callback receives `(update, view)`.
- Returns an unsubscribe function; repeated calls are safe.
- Callback errors are logged and do not interrupt editor updates.

## 4. Diagnostics
## ۴. تشخیص خطاها

### `setEditorDiagnostics(view, diagnostics = [])`

- **Arguments / ورودی‌ها:** an EditorView and an array of CodeMirror lint `Diagnostic` objects.
- **Returns / خروجی:** `undefined`; applies diagnostics to the editor state.
- **Errors / خطاها:** requires an active Engine-owned `EditorView`; `diagnostics` must be an array. The objects inside the array are passed to CodeMirror's diagnostics extension.

### `clearDiagnostics(view)`

- **Arguments / ورودی‌ها:** an EditorView.
- **Returns / خروجی:** `undefined`; clears all current diagnostics.
- **Errors / خطاها:** requires an active Engine-owned `EditorView`.

### `getDiagnosticCount(view)`

- **Arguments / ورودی‌ها:** an EditorView.
- **Returns / خروجی:** the current diagnostic count as a number.
- **Errors / خطاها:** requires an active Engine-owned `EditorView`.

### `getEditorDiagnostics(view)`

- **Arguments / ورودی‌ها:** an EditorView.
- **Returns / خروجی:** an array containing the current diagnostic objects.
- **Errors / خطاها:** requires an active Engine-owned `EditorView`.

## 5. Merge / comparison
## ۵. ادغام و مقایسه

### `createMergeView(options)`

- **Arguments / ورودی‌ها:** `options` object:
  - `parent` — required DOM element.
  - `original` — original document text; defaults to `""`.
  - `modified` — modified document text; defaults to `""`.
  - `language` — supported language; defaults to `"javascript"`.
  - `theme` — theme; defaults to `"dark"`.
- **Returns / خروجی:** CodeMirror `MergeView`.
- **Errors / خطاها:** throws if `parent` is missing or the language or theme is unsupported.
- **Notes / نکته:** current implementation enables revert controls. Call `destroyMergeView(mergeView)` when the comparison is closed to release its resources.

### `destroyMergeView(mergeView)`

- Releases only a MergeView instance created by this Engine. Passing an unmanaged or already destroyed instance throws a `TypeError`.

## 6. Collaboration helpers
## ۶. ابزارهای همکاری

These functions provide CodeMirror collaboration primitives only. They do not create a server, network transport, authentication, authorization, persistence, or conflict-recovery service.
این توابع فقط ابزارهای پایهٔ همکاری CodeMirror را فراهم می‌کنند و به‌تنهایی سرور، ارتباط شبکه، احراز هویت، مجوز دسترسی، ذخیره‌سازی یا بازیابی تعارض ایجاد نمی‌کنند.

### `createCollabExtension(startVersion = 0)`

- **Arguments / ورودی‌ها:** optional starting synchronized version number; must be a non-negative integer.
- **Returns / خروجی:** a CodeMirror collaboration extension.
- **Errors / خطاها:** throws `RangeError` for a negative, fractional, or non-integer starting version.

### `getSendableUpdates(view)`

- **Arguments / ورودی‌ها:** an EditorView with the collaboration extension installed.
- **Returns / خروجی:** an array of pending updates. Each item contains `clientID` and `changes` serialized with `ChangeSet.toJSON()`.

### `getCollabPayload(view)`

- **Arguments / ورودی‌ها:** an EditorView with collaboration enabled.
- **Returns / خروجی:** object `{ version, updates }`; version is the synchronized version and updates are the serialized pending updates.

### `applyRemoteUpdates(view, updates = [])`

- **Arguments / ورودی‌ها:** an EditorView and update array. Each update's `changes` may be a JSON array or a CodeMirror ChangeSet.
- **Returns / خروجی:** `undefined`; applies updates through CodeMirror's `receiveUpdates`.
- **Errors / خطاها:** requires an active Engine-owned `EditorView`; `updates` must be an array. Each item must be an object with a string `clientID` and `changes` represented by a JSON array or `ChangeSet`. Invalid change JSON is rejected. The function does not provide a full collaboration-state schema, network transport, or automatic recovery.

### `getCollabVersion(view)`

- **Arguments / ورودی‌ها:** an EditorView with collaboration enabled.
- **Returns / خروجی:** current synchronized version number.

### `getCollabClientID(view)`

- **Arguments / ورودی‌ها:** an EditorView with collaboration enabled.
- **Returns / خروجی:** CodeMirror collaboration client ID string.

## 7. Current API gaps
## ۷. کمبودهای فعلی API

The following capabilities are **not currently exported**:
قابلیت‌های زیر در حال حاضر از API صادر نشده‌اند:

- A guarded retry mechanism for Engine loading.
- Full collaboration-state schema validation, automatic recovery, server coordination, and network transport are not provided.

- سازوکار کنترل‌شده برای تلاش دوباره هنگام شکست بارگذاری Engine.
- اعتبارسنجی کامل طرح پیام‌ها و بازیابی خودکار وضعیت همکاری هنوز وجود ندارد.

## 8. Dependency note
## ۸. نکتهٔ وابستگی‌ها

The current lockfile resolves one installed version each of `@codemirror/state` and `@codemirror/view`. However, `Engine/package.json` uses semver ranges (caret versions), so dependency declarations are not strictly pinned. Do not change dependency versions as part of toolbar work unless a separate dependency task is approved.
فایل قفل فعلی فقط یک نسخهٔ نصب‌شده از هرکدام از `@codemirror/state` و `@codemirror/view` را ثبت کرده است. بااین‌حال، در `Engine/package.json` از بازه‌های نسخه (علامت caret) استفاده شده و نسخه‌ها کاملاً ثابت نشده‌اند. هنگام ساخت نوار ابزار، نسخهٔ وابستگی‌ها را تغییر ندهید؛ این کار باید در وظیفه‌ای جداگانه بررسی و تأیید شود.


## 9. Distribution and loading
## ۹. خروجی و بارگذاری

The build script `Engine/build.js` bundles `Engine/src/main.js` into two outputs:

- `Engine/dist/codemirror.js` — browser IIFE bundle; after loading it as a classic script, the public API is available as `window.AlfaCodeNowEditor`.
- `Engine/dist/codemirror.cjs` — CommonJS bundle, loaded by Node-based tests with `require("../dist/codemirror.cjs")`.

Build commands must be run from `Engine/`:

```bash
npm ci
npm run build
npm test
```

The application must load the browser bundle before code that reads `window.AlfaCodeNowEditor`. The bundle itself does not mount an application shell or connect the editor to authentication.

## 10. Validation details
## ۱۰. جزئیات اعتبارسنجی

- `createCollabExtension` accepts only non-negative integer starting versions; invalid values throw `RangeError`.
- `createEditor` validates the parent, extensions array, language and theme before creating the EditorView.
- Engine operations that require an EditorView reject views that were not created by this Engine or that have already been destroyed.
- `setEditorDiagnostics` validates that its diagnostics argument is an array. The contents of each diagnostic are passed to CodeMirror's diagnostics implementation.
- `setSelection` validates the selection structure and verifies every anchor/head offset against the current document length.
- `scrollToPosition` accepts a valid zero-based offset. Vertical alignment uses `start` or `end`, otherwise `center`; horizontal alignment uses `start` or `end`, otherwise `nearest`.

## 11. Current automated test coverage
## ۱۱. پوشش آزمون خودکار فعلی

The current repository contains 17 Node test cases across the configured test files:

- 7 tests in `Engine/test/editor-api.test.cjs`.
- 1 test in `Engine/test/document-state.test.cjs`.
- 9 tests in `Editor/Editor/document-manager.test.cjs`.

This is a count of test cases present in the repository, not a claim that the latest workflow run passed. Browser integration and manual UI testing are separate from these Node tests.
