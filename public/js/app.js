/**
 * NOTEFLOW — Vanilla JavaScript UX Interactions
 * Gère l'ouverture des modales, la recherche instantanée côté client,
 * et la confirmation discrète de suppression.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Éléments du DOM
  const searchInput = document.getElementById('searchInput');
  const searchForm = document.getElementById('searchForm');
  const notesGrid = document.getElementById('notesGrid');
  const emptyState = document.getElementById('emptyState');
  const emptyTitle = document.getElementById('emptyTitle');
  const emptyDesc = document.getElementById('emptyDesc');
  const notesCounter = document.getElementById('notesCounter');

  // Modal Création / Édition
  const noteModalBackdrop = document.getElementById('noteModalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const btnCancelModal = document.getElementById('btnCancelModal');
  const noteForm = document.getElementById('noteForm');
  const noteIdInput = document.getElementById('noteIdInput');
  const inputTitle = document.getElementById('inputTitle');
  const inputContent = document.getElementById('inputContent');
  const btnNewNote = document.getElementById('btnNewNote');
  const btnEmptyNew = document.getElementById('btnEmptyNew');

  // Modal Suppression
  const deleteModalBackdrop = document.getElementById('deleteModalBackdrop');
  const deleteForm = document.getElementById('deleteForm');
  const deleteTargetTitle = document.getElementById('deleteTargetTitle');
  const btnCancelDelete = document.getElementById('btnCancelDelete');

  // Initialisation du nombre total de notes
  const allCards = Array.from(document.querySelectorAll('.note-card'));
  const totalNotesCount = allCards.length;

  /* ==========================================================================
     1. Recherche instantanée côté client
     ========================================================================== */
  if (searchInput && allCards.length > 0) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.trim().toLowerCase();
      let visibleCount = 0;

      allCards.forEach((card) => {
        const title = (card.getAttribute('data-title') || '').toLowerCase();
        const contentElem = card.querySelector('.raw-content') || card.querySelector('.note-content');
        const content = (contentElem ? contentElem.textContent : '').toLowerCase();

        const matches = title.includes(term) || content.includes(term);

        if (matches) {
          card.classList.remove('hidden');
          visibleCount++;
        } else {
          card.classList.add('hidden');
        }
      });

      // Mise à jour du compteur
      if (notesCounter) {
        if (term.length > 0) {
          notesCounter.innerHTML = `<strong>${visibleCount}</strong> résultat${visibleCount > 1 ? 's' : ''} sur ${totalNotesCount}`;
        } else {
          notesCounter.innerHTML = `<strong>${totalNotesCount}</strong> note${totalNotesCount > 1 ? 's' : ''}`;
        }
      }

      // Gestion de l'état vide
      if (emptyState) {
        if (visibleCount === 0) {
          emptyState.classList.remove('hidden');
          emptyTitle.textContent = 'Aucune note trouvée';
          emptyDesc.textContent = `Aucun résultat ne correspond à « ${e.target.value} ».`;
        } else {
          emptyState.classList.add('hidden');
        }
      }
    });

    // Évite le rechargement complet si la recherche dynamique suffit
    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        // Laisser la soumission normale si l'utilisateur appuie explicitement sur Entrée
      });
    }
  }

  // Raccourci clavier "/" pour cibler immédiatement la recherche
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput && !isModalOpen()) {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    } else if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  function isModalOpen() {
    return (
      (noteModalBackdrop && !noteModalBackdrop.classList.contains('hidden')) ||
      (deleteModalBackdrop && !deleteModalBackdrop.classList.contains('hidden'))
    );
  }

  function closeAllModals() {
    if (noteModalBackdrop) noteModalBackdrop.classList.add('hidden');
    if (deleteModalBackdrop) deleteModalBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
  }

  /* ==========================================================================
     2. Modale : Nouvelle note
     ========================================================================== */
  function openCreateModal() {
    modalTitle.textContent = 'Nouvelle note';
    noteForm.action = '/notes';
    noteIdInput.value = '';
    inputTitle.value = '';
    inputContent.value = '';

    // Réinitialiser la couleur par défaut
    const defaultColorRadio = noteForm.querySelector('input[name="color"][value="default"]');
    if (defaultColorRadio) defaultColorRadio.checked = true;

    noteModalBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      inputTitle.focus();
    }, 80);
  }

  if (btnNewNote) {
    btnNewNote.addEventListener('click', openCreateModal);
  }
  if (btnEmptyNew) {
    btnEmptyNew.addEventListener('click', openCreateModal);
  }

  /* ==========================================================================
     3. Modale : Modifier une note
     ========================================================================== */
  function openEditModal(card) {
    const noteId = card.getAttribute('data-id');
    const title = card.getAttribute('data-title') || '';
    const color = card.getAttribute('data-color') || 'default';
    const contentTemplate = card.querySelector('.raw-content');
    const content = contentTemplate ? contentTemplate.innerHTML : '';

    modalTitle.textContent = 'Modifier la note';
    noteForm.action = `/notes/${noteId}`;
    noteIdInput.value = noteId;
    inputTitle.value = title;
    inputContent.value = content;

    const colorRadio = noteForm.querySelector(`input[name="color"][value="${color}"]`);
    if (colorRadio) {
      colorRadio.checked = true;
    }

    noteModalBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      inputTitle.focus();
    }, 80);
  }

  // Délégation d'événements pour les boutons d'édition
  document.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit');
    if (editBtn) {
      const card = editBtn.closest('.note-card');
      if (card) {
        openEditModal(card);
      }
    }
  });

  /* ==========================================================================
     4. Modale : Suppression d'une note
     ========================================================================== */
  function openDeleteModal(id, title) {
    deleteTargetTitle.textContent = `« ${title} »`;
    deleteForm.action = `/notes/${id}/delete`;

    deleteModalBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  document.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.btn-delete');
    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-id');
      const title = deleteBtn.getAttribute('data-title') || 'cette note';
      openDeleteModal(id, title);
    }
  });

  /* ==========================================================================
     5. Fermeture des modales
     ========================================================================== */
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeAllModals);
  }
  if (btnCancelModal) {
    btnCancelModal.addEventListener('click', closeAllModals);
  }
  if (btnCancelDelete) {
    btnCancelDelete.addEventListener('click', closeAllModals);
  }

  // Fermeture lors d'un clic en dehors de la carte modal
  [noteModalBackdrop, deleteModalBackdrop].forEach((backdrop) => {
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          closeAllModals();
        }
      });
    }
  });
});
