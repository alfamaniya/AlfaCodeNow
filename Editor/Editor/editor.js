#editor {
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

#editor .editor-document {
  width: 100%;
  height: 100%;
  min-height: 0;
}

#editor .editor-document[hidden] {
  display: none;
}

#editor .cm-editor {
  height: 100%;
  font-size: 13px;
}

#editor .cm-scroller {
  overflow: auto;
}

#preview {
  min-height: 0;
  overflow: hidden;
  background: #ffffff;
}

#preview .preview-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #ffffff;
}

.editor-topbar,
.editor-bottombar {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  background: #171e2c;
  color: #aebbd0;
}

.editor-topbar {
  min-height: 34px;
  border-bottom: 1px solid #293449;
}

.editor-topbar-actions {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.editor-bottombar {
  min-height: 26px;
  justify-content: flex-end;
  border-top: 1px solid #293449;
  background: #141b28;
}

.theme-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #aebbd0;
  font: 600 9px system-ui, sans-serif;
  cursor: pointer;
  user-select: none;
}

.theme-switch input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.theme-switch-track {
  position: relative;
  width: 30px;
  height: 16px;
  border: 1px solid #52708f;
  border-radius: 999px;
  background: #26364a;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.theme-switch-track::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #dce8f6;
  transition: transform 0.15s ease;
}

.theme-switch input:checked + .theme-switch-track {
  background: #1769bd;
  border-color: #4a9bea;
}

.theme-switch input:checked + .theme-switch-track::after {
  transform: translateX(14px);
}

.theme-switch input:focus-visible + .theme-switch-track,
.language-tab:focus-visible {
  outline: 2px solid #8fc5ff;
  outline-offset: 2px;
}

.language-tabs {
  min-height: 36px;
  display: flex;
  align-items: stretch;
  gap: 3px;
  padding: 3px 7px 0;
  background: #101725;
  border-bottom: 1px solid #303b50;
}

.language-tab {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-bottom: 0;
  border-radius: 5px 5px 0 0;
  background: transparent;
  color: #aebbd0;
  font: 600 11px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.language-tab:hover {
  background: #202b40;
  color: #f2f4fa;
}

.language-tab.is-active {
  background: #1769bd;
  color: #ffffff;
  border-color: #4a9bea;
  box-shadow: inset 0 2px 0 #9bcfff;
}

@media (max-width: 640px) {
  .editor-topbar {
    min-height: 32px;
    padding: 0 8px;
  }

  .editor-topbar-actions {
    gap: 7px;
  }

  .editor-bottombar {
    min-height: 25px;
    padding: 0 8px;
  }

  .language-tabs {
    min-height: 34px;
    gap: 2px;
    padding: 2px 5px 0;
  }

  .language-tab {
    min-height: 31px;
    padding: 0 10px;
    font-size: 10px;
  }
}

/* Document tabs */
.document-tabs {
  --document-tab-count: 1;
  --document-tab-width: 100%;
  min-width: 0;
  min-height: 36px;
  display: flex;
  align-items: stretch;
  gap: 3px;
  padding: 3px 7px 0;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  background: #101725;
  border-bottom: 1px solid #303b50;
}
.document-tab {
  flex: 0 0 max(132px, var(--document-tab-width));
  min-width: 0;
  max-width: none;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 6px 0 10px;
  border: 1px solid transparent; border-bottom: 0; border-radius: 5px 5px 0 0;
  background: #182235; color: #aebbd0;
}
.document-tab.is-active {
  background: #1769bd; border-color: #4a9bea; color: #fff;
  box-shadow: inset 0 2px 0 #9bcfff;
}
.document-tab-label, .document-tab-close, .document-add-button {
  min-height: 29px; border: 0; background: transparent; color: inherit;
  font: 600 11px system-ui, sans-serif; cursor: pointer;
}
.document-tab-label {
  flex: 1 1 auto;
  min-width: 0;
  max-width: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.document-tab-close { width: 20px; padding: 0; border-radius: 4px; font-size: 16px; }
.document-tab-close:hover { background: rgba(255,255,255,.16); }
.document-tab-dirty { color: #ffd166; font-size: 8px; }
.document-add-button {
  flex: 0 0 auto;
  min-height: 25px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid #2863a5;
  border-radius: 5px;
  background: #193b65;
  color: #fff;
  font: 600 10px system-ui, sans-serif;
  white-space: nowrap;
}
.document-add-button:hover { background: #245486; }
@media (max-width: 640px) {
  .document-tabs { min-height: 34px; gap: 2px; padding: 2px 5px 0; }
  .document-tab { flex-basis: max(112px, var(--document-tab-width)); }
  .document-tab-label { font-size: 10px; }
  .document-tab-close { min-height: 27px; }
  .document-add-button { min-height: 24px; padding: 0 7px; font-size: 9px; }
}


.document-tabbar {
  min-width: 0;
  overflow: hidden;
  background: #101725;
}
.document-tabbar .document-tabs {
  width: 100%;
}

/* Active document language selector */
.language-control {
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #aebbd0;
  font: 600 10px system-ui, sans-serif;
}
.language-control select {
  min-width: 112px;
  min-height: 25px;
  padding: 0 24px 0 8px;
  border: 1px solid #2863a5;
  border-radius: 5px;
  background: #193b65;
  color: #fff;
  font: 600 10px system-ui, sans-serif;
  cursor: pointer;
}
.language-control select:focus-visible {
  outline: 2px solid #8fc5ff;
  outline-offset: 2px;
}
@media (max-width: 640px) {
  .language-control { gap: 4px; font-size: 9px; }
  .language-control select { min-width: 92px; min-height: 24px; padding-left: 6px; font-size: 9px; }
}
