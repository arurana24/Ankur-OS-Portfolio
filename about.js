// About page interactions

// Sidebar toggle
const sidebarToggle = document.querySelector('.notes-sidebar-toggle');
const notesWindow = document.querySelector('.notes-window');

if (sidebarToggle && notesWindow) {
  sidebarToggle.addEventListener('click', () => {
    const expanded = sidebarToggle.getAttribute('aria-expanded') === 'true';
    sidebarToggle.setAttribute('aria-expanded', String(!expanded));
    notesWindow.classList.toggle('is-sidebar-hidden', expanded);
  });
}

// Notes list navigation - sync with scroll
const notesList = document.querySelector('.notes-list');
const noteEditor = document.querySelector('.note-editor');

if (notesList && noteEditor) {
  const sections = noteEditor.querySelectorAll('section[id]');
  const noteRows = notesList.querySelectorAll('.note-row[href^="#"]');

  const observer = new IntersectionObserver((entries) => {
    const draftOpen = document.querySelector('.note-draft') && !document.querySelector('.note-draft').hidden;
    if (draftOpen) return;
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        notesList.querySelectorAll('.note-row').forEach(row => {
          row.classList.toggle('is-selected', row.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { root: noteEditor, threshold: 0.5 });

  sections.forEach(section => observer.observe(section));

  // Click to scroll
  noteRows.forEach(row => {
    row.addEventListener('click', e => {
      e.preventDefault();
      const target = noteEditor.querySelector(row.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// Timeline expand/collapse
const timelineExpands = document.querySelectorAll('.timeline-expand');

timelineExpands.forEach(btn => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    const targetId = btn.getAttribute('aria-controls');
    const details = document.getElementById(targetId);

    btn.setAttribute('aria-expanded', String(!expanded));
    if (details) {
      details.hidden = expanded;
    }
  });
});

// Temporary local-only note composer
const composeBtn = document.querySelector('.notes-compose');
const draftRow = document.querySelector('.note-row--draft');
const aboutDoc = document.getElementById('about-document');
const noteDraft = document.querySelector('.note-draft');
const draftBack = document.querySelector('.draft-back');
const draftTitle = document.querySelector('.draft-title');
const draftBody = document.querySelector('.draft-body');
const countEls = document.querySelectorAll('.note-count, .folder-count, .notes-account small');

if (composeBtn && draftRow && aboutDoc && noteDraft) {
  const allRows = document.querySelectorAll('.notes-list .note-row');

  const setCount = (n) => {
    countEls.forEach(el => {
      el.textContent = el.classList.contains('folder-count') ? String(n) : `${n} notes`;
    });
  };

  const selectRow = (targetRow) => {
    allRows.forEach(r => r.classList.toggle('is-selected', r === targetRow));
  };

  const openDraft = () => {
    draftRow.hidden = false;
    setCount(6);
    aboutDoc.hidden = true;
    noteDraft.hidden = false;
    selectRow(draftRow);
    if (noteEditor) noteEditor.scrollTop = 0;
    if (draftTitle && !draftTitle.value.trim()) {
      draftTitle.focus();
    } else if (draftBody) {
      draftBody.focus();
    }
  };

  const closeDraft = (keepIfEdited = true) => {
    noteDraft.hidden = true;
    aboutDoc.hidden = false;
    const hasContent = Boolean((draftTitle && draftTitle.value.trim()) || (draftBody && draftBody.textContent.trim()));
    if (!keepIfEdited || !hasContent) {
      draftRow.hidden = true;
      setCount(5);
    }
  };

  composeBtn.addEventListener('click', openDraft);
  draftRow.addEventListener('click', openDraft);

  if (draftBack) {
    draftBack.addEventListener('click', () => {
      closeDraft(true);
      const firstRow = document.querySelector('.notes-list .note-row[href="#about"]');
      if (firstRow) selectRow(firstRow);
    });
  }

  document.querySelectorAll('.notes-list .note-row[href^="#"]').forEach(row => {
    row.addEventListener('click', () => {
      if (!noteDraft.hidden) closeDraft(true);
    });
  });

  const DRAFT_KEY = 'ankur_about_draft';

  const saveDraft = () => {
    const t = draftTitle ? draftTitle.value : '';
    const b = draftBody ? draftBody.textContent : '';
    try {
      if (t.trim() || b.trim()) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title: t, body: b }));
      } else {
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch {}
  };

  const syncDraftPreview = () => {
    const titleEl = draftRow.querySelector('strong');
    const subEl = draftRow.querySelector('span');
    const t = draftTitle ? draftTitle.value.trim() : '';
    const b = draftBody ? draftBody.textContent.trim() : '';
    if (titleEl) titleEl.textContent = t || 'New Note';
    if (subEl) subEl.textContent = b || 'Start typing\u2026';
  };

  // Restore saved local note across refreshes
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if ((saved.title && saved.title.trim()) || (saved.body && saved.body.trim())) {
        if (draftTitle) draftTitle.value = saved.title || '';
        if (draftBody) draftBody.textContent = saved.body || '';
        syncDraftPreview();
        draftRow.hidden = false;
        setCount(6);
      }
    }
  } catch {}

  if (draftTitle) draftTitle.addEventListener('input', () => { syncDraftPreview(); saveDraft(); });
  if (draftBody) draftBody.addEventListener('input', () => { syncDraftPreview(); saveDraft(); });
}