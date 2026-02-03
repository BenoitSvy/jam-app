// État de l'application
let state = {
    musicians: [],
    customInstruments: [],
    teams: {}, // { colorIndex: { name: '' } }
    currentView: 'instrument',
    currentListId: null
};

// Instruments par défaut
const defaultInstruments = [
    { id: 'drums', name: 'Batterie', emoji: '🥁' },
    { id: 'guitar', name: 'Guitare', emoji: '🎸' },
    { id: 'bass', name: 'Basse', emoji: '🎸' },
    { id: 'keys', name: 'Clavier', emoji: '🎹' },
    { id: 'vocals', name: 'Chant', emoji: '🎤' }
];

// Couleurs d'équipe disponibles
const teamColors = [
    { index: 0, name: 'Neutre', color: '#f5f5f5' },
    { index: 1, name: 'Rouge', color: '#ffcdd2' },
    { index: 2, name: 'Vert', color: '#c8e6c9' },
    { index: 3, name: 'Bleu', color: '#bbdefb' },
    { index: 4, name: 'Jaune', color: '#fff9c4' },
    { index: 5, name: 'Violet', color: '#e1bee7' },
    { index: 6, name: 'Orange', color: '#ffccbc' },
    { index: 7, name: 'Turquoise', color: '#b2dfdb' },
    { index: 8, name: 'Marron', color: '#d7ccc8' },
    { index: 9, name: 'Gris', color: '#cfd8dc' },
    { index: 10, name: 'Rose', color: '#f8bbd9' },
    { index: 11, name: 'Lime', color: '#dcedc8' },
    { index: 12, name: 'Cyan', color: '#b3e5fc' }
];

// Variables pour le drag and drop
let draggedItem = null;

// Éléments DOM
const screens = {
    home: document.getElementById('screen-home'),
    load: document.getElementById('screen-load'),
    add: document.getElementById('screen-add'),
    list: document.getElementById('screen-list')
};

// Initialisation
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function init() {
    setupEventListeners();
    showScreen('home');
}

function setupEventListeners() {
    // Écran d'accueil
    document.getElementById('btn-new-session').addEventListener('click', () => {
        resetState();
        showScreen('add');
    });
    document.getElementById('btn-load-list').addEventListener('click', () => {
        loadSavedLists();
        showScreen('load');
    });

    // Écran de chargement
    document.getElementById('btn-back-home').addEventListener('click', () => showScreen('home'));

    // Écran d'ajout
    document.getElementById('btn-settings-add').addEventListener('click', openSettingsMenu);
    document.getElementById('musician-name').addEventListener('input', updateAddButton);
    document.getElementById('btn-add-instrument').addEventListener('click', openInstrumentModal);
    document.getElementById('btn-add-musician').addEventListener('click', addMusician);
    document.getElementById('btn-go-to-list').addEventListener('click', () => {
        if (state.musicians.length > 0) {
            renderMusiciansList();
            showScreen('list');
        }
    });

    // Instruments par défaut
    document.querySelectorAll('.instrument-btn:not(.btn-add-instrument)').forEach(btn => {
        btn.addEventListener('click', () => selectInstrument(btn));
    });

    // Écran liste
    document.getElementById('btn-settings-list').addEventListener('click', openSettingsMenu);
    document.getElementById('btn-add-more').addEventListener('click', () => showScreen('add'));
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Modal instrument
    document.getElementById('btn-cancel-instrument').addEventListener('click', closeInstrumentModal);
    document.getElementById('btn-confirm-instrument').addEventListener('click', addCustomInstrument);

    // Modal couleur
    document.getElementById('btn-cancel-color').addEventListener('click', closeColorModal);
    document.getElementById('btn-mark-played').addEventListener('click', markCurrentMusicianAsPlayed);
    document.getElementById('btn-delete-musician').addEventListener('click', deleteCurrentMusician);

    // Modal suppression
    document.getElementById('btn-cancel-delete').addEventListener('click', closeDeleteModal);

    // Modal confirmation
    document.getElementById('btn-confirm-no').addEventListener('click', closeConfirmModal);

    // Modal sauvegarde
    document.getElementById('btn-cancel-save').addEventListener('click', closeSaveModal);
    document.getElementById('btn-confirm-save').addEventListener('click', saveList);

    // Modal nom d'équipe
    document.getElementById('btn-cancel-team-name').addEventListener('click', closeTeamNameModal);
    document.getElementById('btn-confirm-team-name').addEventListener('click', confirmTeamName);

    // Menu paramètres
    document.getElementById('btn-save-list').addEventListener('click', () => {
        closeSettingsMenu();
        openSaveModal();
    });
    document.getElementById('btn-go-home').addEventListener('click', () => {
        closeSettingsMenu();
        confirmGoHome();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
        closeSettingsMenu();
        confirmRestart();
    });
    document.getElementById('btn-close-menu').addEventListener('click', closeSettingsMenu);
    document.getElementById('menu-settings').addEventListener('click', (e) => {
        if (e.target.id === 'menu-settings') closeSettingsMenu();
    });
}

function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');

    // Mettre à jour le bouton liste
    const btnGoToList = document.getElementById('btn-go-to-list');
    if (btnGoToList) {
        btnGoToList.style.display = state.musicians.length > 0 ? 'block' : 'none';
    }
}

function resetState() {
    state = {
        musicians: [],
        customInstruments: [],
        teams: {},
        currentView: 'instrument',
        currentListId: null
    };
    document.getElementById('musician-name').value = '';
    deselectAllInstruments();
    updateAddButton();
    removeCustomInstrumentButtons();
}

// === Gestion des instruments ===

function selectInstrument(btn) {
    deselectAllInstruments();
    btn.classList.add('selected');
    updateAddButton();
}

function deselectAllInstruments() {
    document.querySelectorAll('.instrument-btn').forEach(b => b.classList.remove('selected'));
}

function updateAddButton() {
    const name = document.getElementById('musician-name').value.trim();
    const selected = document.querySelector('.instrument-btn.selected');
    document.getElementById('btn-add-musician').disabled = !name || !selected;
}

function openInstrumentModal() {
    document.getElementById('new-instrument-name').value = '';
    document.getElementById('new-instrument-emoji').value = '';
    document.getElementById('modal-instrument').classList.add('active');
}

function closeInstrumentModal() {
    document.getElementById('modal-instrument').classList.remove('active');
}

function addCustomInstrument() {
    const name = document.getElementById('new-instrument-name').value.trim();
    const emoji = document.getElementById('new-instrument-emoji').value.trim() || '🎵';

    if (!name) return;

    const id = 'custom_' + Date.now();
    state.customInstruments.push({ id, name, emoji });

    // Créer le bouton
    const grid = document.getElementById('instruments-grid');
    const addBtn = document.getElementById('btn-add-instrument');

    const btn = document.createElement('button');
    btn.className = 'instrument-btn';
    btn.dataset.instrument = id;
    btn.textContent = `${emoji} ${name}`;
    btn.addEventListener('click', () => selectInstrument(btn));

    grid.insertBefore(btn, addBtn);

    closeInstrumentModal();
    selectInstrument(btn);
}

function removeCustomInstrumentButtons() {
    document.querySelectorAll('.instrument-btn[data-instrument^="custom_"]').forEach(btn => btn.remove());
}

// === Gestion des musiciens ===

function addMusician() {
    const name = document.getElementById('musician-name').value.trim();
    const selectedBtn = document.querySelector('.instrument-btn.selected');

    if (!name || !selectedBtn) return;

    const instrumentId = selectedBtn.dataset.instrument;
    const instrument = getInstrumentById(instrumentId);

    state.musicians.push({
        id: Date.now().toString(),
        name,
        instrumentId,
        instrumentName: instrument.name,
        instrumentEmoji: instrument.emoji,
        teamColor: 0,
        played: false
    });

    document.getElementById('musician-name').value = '';
    deselectAllInstruments();
    updateAddButton();

    // Afficher le bouton "Liste des musiciens"
    document.getElementById('btn-go-to-list').style.display = 'block';

    // Focus sur le champ nom pour ajout rapide
    document.getElementById('musician-name').focus();
}

function getInstrumentById(id) {
    const defaultInst = defaultInstruments.find(i => i.id === id);
    if (defaultInst) return defaultInst;
    return state.customInstruments.find(i => i.id === id) || { name: id, emoji: '🎵' };
}

// === Affichage de la liste ===

function renderMusiciansList() {
    const container = document.getElementById('musicians-container');
    container.innerHTML = '';

    if (state.currentView === 'instrument') {
        renderByInstrument(container);
    } else {
        renderByTeam(container);
    }

    setupDragAndDrop();
}

function renderByInstrument(container) {
    // Grouper par instrument
    const groups = {};
    state.musicians.forEach(m => {
        if (!groups[m.instrumentId]) {
            groups[m.instrumentId] = {
                name: m.instrumentName,
                emoji: m.instrumentEmoji,
                musicians: []
            };
        }
        groups[m.instrumentId].musicians.push(m);
    });

    Object.entries(groups).forEach(([instrumentId, group]) => {
        const div = document.createElement('div');
        div.className = 'instrument-group';
        div.innerHTML = `
            <div class="group-title">${group.emoji} ${group.name}</div>
            <div class="musicians-list" data-instrument="${instrumentId}">
                ${group.musicians.map(m => createMusicianButton(m, false)).join('')}
            </div>
        `;
        container.appendChild(div);
    });
}

function renderByTeam(container) {
    // Séparer les musiciens avec équipe et sans équipe
    const teamsWithColor = {};
    const noTeamByInstrument = {};

    state.musicians.forEach(m => {
        const color = m.teamColor || 0;
        if (color === 0) {
            // Sans équipe : grouper par instrument
            if (!noTeamByInstrument[m.instrumentId]) {
                noTeamByInstrument[m.instrumentId] = {
                    name: m.instrumentName,
                    emoji: m.instrumentEmoji,
                    musicians: []
                };
            }
            noTeamByInstrument[m.instrumentId].musicians.push(m);
        } else {
            // Avec équipe
            if (!teamsWithColor[color]) {
                teamsWithColor[color] = [];
            }
            teamsWithColor[color].push(m);
        }
    });

    // Afficher les équipes avec couleur d'abord
    const sortedColors = Object.keys(teamsWithColor).sort((a, b) => parseInt(a) - parseInt(b));

    sortedColors.forEach(colorIndex => {
        const musicians = teamsWithColor[colorIndex];
        const teamName = state.teams[colorIndex]?.name || '';

        const div = document.createElement('div');
        div.className = `team-group team-header-${colorIndex}`;

        const titleClass = teamName ? '' : 'empty';

        div.innerHTML = `
            <div class="group-title team-title ${titleClass}"
                 data-team-color="${colorIndex}"
                 onclick="openTeamNameModal(${colorIndex})">
                ${teamName}
            </div>
            <div class="musicians-list" data-team="${colorIndex}">
                ${musicians.map(m => createMusicianButton(m, true)).join('')}
            </div>
        `;
        container.appendChild(div);
    });

    // Afficher les musiciens sans équipe, groupés par instrument
    Object.entries(noTeamByInstrument).forEach(([instrumentId, group]) => {
        const div = document.createElement('div');
        div.className = 'team-group no-team';

        div.innerHTML = `
            <div class="group-title">
                ${group.emoji} ${group.name}
            </div>
            <div class="musicians-list" data-instrument="${instrumentId}">
                ${group.musicians.map(m => createMusicianButton(m, false)).join('')}
            </div>
        `;
        container.appendChild(div);
    });
}

function createMusicianButton(musician, showInstrument) {
    const playedClass = musician.played ? 'played' : '';
    const colorClass = `team-color-${musician.teamColor}`;
    const instrumentSpan = showInstrument ?
        `<span class="musician-instrument">${musician.instrumentEmoji} ${musician.instrumentName}</span>` : '';

    return `
        <button class="musician-btn ${colorClass} ${playedClass}"
                data-id="${musician.id}"
                draggable="true">
            ${musician.name}${instrumentSpan}
        </button>
    `;
}

function switchView(view) {
    state.currentView = view;
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    renderMusiciansList();
}

// === Gestion des équipes (couleurs) ===

function getAvailableColors(currentMusicianId) {
    const musician = state.musicians.find(m => m.id === currentMusicianId);
    if (!musician) return [];

    // Trouver toutes les couleurs utilisées
    const usedColors = new Set();
    state.musicians.forEach(m => {
        if (m.teamColor > 0) {
            usedColors.add(m.teamColor);
        }
    });

    // Compter les membres par équipe
    const teamCounts = {};
    state.musicians.forEach(m => {
        if (m.teamColor > 0) {
            teamCounts[m.teamColor] = (teamCounts[m.teamColor] || 0) + 1;
        }
    });

    // Vérifier si le musicien actuel est seul dans son équipe
    const currentTeamCount = teamCounts[musician.teamColor] || 0;
    const isAloneInTeam = musician.teamColor > 0 && currentTeamCount === 1;

    // Construire la liste des couleurs disponibles
    let available = [0]; // Neutre toujours disponible

    // Ajouter les couleurs existantes (sauf la couleur actuelle)
    usedColors.forEach(color => {
        if (color !== musician.teamColor) {
            available.push(color);
        }
    });

    // Ajouter une nouvelle couleur seulement si le musicien n'est pas seul dans son équipe
    if (!isAloneInTeam) {
        // Trouver la prochaine couleur disponible
        let nextColor = 1;
        while (usedColors.has(nextColor)) {
            nextColor++;
        }
        if (nextColor <= 12) {
            available.push(nextColor);
        }
    }

    return available;
}

let currentMusicianForColor = null;

function openColorModal(musicianId) {
    currentMusicianForColor = musicianId;
    const musician = state.musicians.find(m => m.id === musicianId);
    const availableColors = getAvailableColors(musicianId);

    const container = document.getElementById('color-options');
    container.innerHTML = '';

    availableColors.forEach(colorIndex => {
        const color = teamColors[colorIndex];
        const div = document.createElement('div');
        div.className = `color-option ${colorIndex === 0 ? 'neutral' : ''}`;
        div.style.backgroundColor = color.color;
        div.title = color.name;
        div.addEventListener('click', () => setMusicianColor(musicianId, colorIndex));
        container.appendChild(div);
    });

    // Mettre à jour le bouton "A joué"
    const btnPlayed = document.getElementById('btn-mark-played');
    btnPlayed.textContent = musician.played ? '↩️ N\'a pas joué' : '✓ A joué';

    document.getElementById('modal-color').classList.add('active');
}

function closeColorModal() {
    document.getElementById('modal-color').classList.remove('active');
    currentMusicianForColor = null;
}

function setMusicianColor(musicianId, colorIndex) {
    const musician = state.musicians.find(m => m.id === musicianId);
    if (musician) {
        musician.teamColor = colorIndex;
        renderMusiciansList();
    }
    closeColorModal();
}

function markCurrentMusicianAsPlayed() {
    if (currentMusicianForColor) {
        const musician = state.musicians.find(m => m.id === currentMusicianForColor);
        if (musician) {
            musician.played = !musician.played;
            if (musician.played) {
                musician.teamColor = 0; // Remettre neutre quand a joué
            }
            renderMusiciansList();
        }
    }
    closeColorModal();
}

function deleteCurrentMusician() {
    if (currentMusicianForColor) {
        const musician = state.musicians.find(m => m.id === currentMusicianForColor);
        if (musician) {
            document.getElementById('confirm-title').textContent = 'Supprimer ?';
            document.getElementById('confirm-message').textContent =
                `Voulez-vous vraiment supprimer "${musician.name}" ?`;

            document.getElementById('btn-confirm-yes').textContent = 'Supprimer';
            document.getElementById('btn-confirm-yes').onclick = () => {
                state.musicians = state.musicians.filter(m => m.id !== currentMusicianForColor);
                closeConfirmModal();
                closeColorModal();
                renderMusiciansList();
                if (state.musicians.length === 0) {
                    showScreen('add');
                }
            };

            document.getElementById('btn-confirm-no').textContent = 'Annuler';
            document.getElementById('modal-confirm').classList.add('active');
        }
    }
}

// === Nom d'équipe ===

let currentTeamForName = null;

function openTeamNameModal(colorIndex) {
    currentTeamForName = colorIndex;
    const currentName = state.teams[colorIndex]?.name || '';
    document.getElementById('team-name-input').value = currentName;
    document.getElementById('modal-team-name').classList.add('active');
}

function closeTeamNameModal() {
    document.getElementById('modal-team-name').classList.remove('active');
    currentTeamForName = null;
}

function confirmTeamName() {
    const name = document.getElementById('team-name-input').value.trim();
    if (currentTeamForName !== null) {
        if (!state.teams[currentTeamForName]) {
            state.teams[currentTeamForName] = {};
        }
        state.teams[currentTeamForName].name = name;
        renderMusiciansList();
    }
    closeTeamNameModal();
}

// === Suppression / Marquage comme joué ===

let currentMusicianForDelete = null;

function openDeleteModal(musicianId) {
    currentMusicianForDelete = musicianId;
    const musician = state.musicians.find(m => m.id === musicianId);

    if (!musician) return;

    // Vérifier si le musicien a une équipe
    const hasTeam = musician.teamColor > 0;
    const teamMembers = hasTeam ?
        state.musicians.filter(m => m.teamColor === musician.teamColor) : [];

    document.getElementById('delete-message').textContent =
        `Supprimer "${musician.name}" ?`;

    // Masquer le bouton équipe si pas d'équipe ou seul
    const btnTeam = document.getElementById('btn-delete-team');
    if (hasTeam && teamMembers.length > 1) {
        btnTeam.style.display = 'block';
        btnTeam.textContent = `Toute l'équipe (${teamMembers.length})`;
        btnTeam.onclick = () => deleteTeam(musician.teamColor);
    } else {
        btnTeam.style.display = 'none';
    }

    document.getElementById('btn-delete-person').onclick = () => deleteMusician(musicianId);

    document.getElementById('modal-delete').classList.add('active');
}

function closeDeleteModal() {
    document.getElementById('modal-delete').classList.remove('active');
    currentMusicianForDelete = null;
}

function deleteMusician(musicianId) {
    state.musicians = state.musicians.filter(m => m.id !== musicianId);
    renderMusiciansList();
    closeDeleteModal();

    // Si plus de musiciens, retourner à l'ajout
    if (state.musicians.length === 0) {
        showScreen('add');
    }
}

function deleteTeam(teamColor) {
    state.musicians = state.musicians.filter(m => m.teamColor !== teamColor);
    delete state.teams[teamColor];
    renderMusiciansList();
    closeDeleteModal();

    if (state.musicians.length === 0) {
        showScreen('add');
    }
}

function markAsPlayed(musicianId) {
    const musician = state.musicians.find(m => m.id === musicianId);
    if (musician) {
        // Si déjà joué, on le "déjoue" en remettant neutre
        if (musician.played) {
            musician.played = false;
            musician.teamColor = 0;
        } else {
            musician.played = true;
        }
        renderMusiciansList();
    }
}

// === Drag and Drop ===

function setupDragAndDrop() {
    const buttons = document.querySelectorAll('.musician-btn');

    buttons.forEach(btn => {
        // Click pour ouvrir le modal d'options
        btn.addEventListener('click', (e) => {
            const musicianId = btn.dataset.id;
            openColorModal(musicianId);
        });

        // Drag events
        btn.addEventListener('dragstart', handleDragStart);
        btn.addEventListener('dragend', handleDragEnd);
        btn.addEventListener('dragover', handleDragOver);
        btn.addEventListener('dragleave', handleDragLeave);
        btn.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    draggedItem = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    document.querySelectorAll('.musician-btn').forEach(btn => {
        btn.classList.remove('drag-over');
    });
    draggedItem = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const btn = e.currentTarget;
    if (btn !== draggedItem) {
        btn.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const targetBtn = e.currentTarget;
    targetBtn.classList.remove('drag-over');

    if (!draggedItem || draggedItem === targetBtn) return;

    const draggedId = draggedItem.dataset.id;
    const targetId = targetBtn.dataset.id;

    const draggedIndex = state.musicians.findIndex(m => m.id === draggedId);
    const targetIndex = state.musicians.findIndex(m => m.id === targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
        const [removed] = state.musicians.splice(draggedIndex, 1);
        state.musicians.splice(targetIndex, 0, removed);
        renderMusiciansList();
    }
}

// === Menu paramètres ===

function openSettingsMenu() {
    document.getElementById('menu-settings').classList.add('active');
}

function closeSettingsMenu() {
    document.getElementById('menu-settings').classList.remove('active');
}

// === Confirmations ===

function confirmGoHome() {
    if (state.musicians.length === 0) {
        showScreen('home');
        return;
    }

    document.getElementById('confirm-title').textContent = 'Retourner à l\'accueil ?';
    document.getElementById('confirm-message').textContent =
        'Voulez-vous sauvegarder la liste avant de quitter ?';

    document.getElementById('btn-confirm-yes').textContent = 'Sauvegarder';
    document.getElementById('btn-confirm-yes').onclick = () => {
        closeConfirmModal();
        openSaveModal();
    };

    document.getElementById('btn-confirm-no').textContent = 'Quitter sans sauvegarder';
    document.getElementById('btn-confirm-no').onclick = () => {
        closeConfirmModal();
        showScreen('home');
    };

    document.getElementById('modal-confirm').classList.add('active');
}

function confirmRestart() {
    document.getElementById('confirm-title').textContent = 'Recommencer à zéro ?';
    document.getElementById('confirm-message').textContent =
        'Cela supprimera tous les musiciens de la session actuelle.';

    document.getElementById('btn-confirm-yes').textContent = 'Oui, recommencer';
    document.getElementById('btn-confirm-yes').onclick = () => {
        closeConfirmModal();
        resetState();
        showScreen('add');
    };

    document.getElementById('btn-confirm-no').textContent = 'Annuler';

    document.getElementById('modal-confirm').classList.add('active');
}

function closeConfirmModal() {
    document.getElementById('modal-confirm').classList.remove('active');
}

// === Sauvegarde ===

function openSaveModal() {
    document.getElementById('save-list-name').value = '';
    document.getElementById('modal-save').classList.add('active');
}

function closeSaveModal() {
    document.getElementById('modal-save').classList.remove('active');
}

function saveList() {
    const name = document.getElementById('save-list-name').value.trim();
    if (!name) {
        alert('Veuillez entrer un nom pour la liste');
        return;
    }

    const lists = getListsFromStorage();

    const data = {
        id: state.currentListId || Date.now().toString(),
        name,
        musicians: state.musicians,
        teams: state.teams,
        createdAt: new Date().toISOString()
    };

    if (state.currentListId) {
        // Mise à jour
        const index = lists.findIndex(l => l.id === state.currentListId);
        if (index !== -1) {
            lists[index] = { ...lists[index], ...data };
        }
    } else {
        // Nouvelle liste
        lists.push(data);
        state.currentListId = data.id;
    }

    saveListsToStorage(lists);
    closeSaveModal();
    alert('Liste sauvegardée !');
}

// === Fonctions localStorage ===

function getListsFromStorage() {
    const data = localStorage.getItem('jamapp_lists');
    return data ? JSON.parse(data) : [];
}

function saveListsToStorage(lists) {
    localStorage.setItem('jamapp_lists', JSON.stringify(lists));
}

// === Chargement des listes ===

function loadSavedLists() {
    const container = document.getElementById('saved-lists');
    const lists = getListsFromStorage();

    if (lists.length === 0) {
        container.innerHTML = '<p class="no-lists">Aucune liste sauvegardée</p>';
        return;
    }

    container.innerHTML = lists.map(list => `
        <div class="saved-list-item">
            <div class="list-info" onclick="loadList('${list.id}')">
                <div class="list-name">${list.name}</div>
                <div class="list-date">${list.musicians?.length || 0} musiciens - ${formatDate(list.createdAt)}</div>
            </div>
            <button class="btn-delete-list" onclick="confirmDeleteList('${list.id}', '${list.name}')">🗑️</button>
        </div>
    `).join('');
}

function loadList(listId) {
    const lists = getListsFromStorage();
    const list = lists.find(l => l.id === listId);

    if (list) {
        state.musicians = list.musicians || [];
        state.teams = list.teams || {};
        state.currentListId = list.id;

        // Recréer les boutons d'instruments personnalisés si nécessaire
        const customIds = new Set();
        state.musicians.forEach(m => {
            if (m.instrumentId.startsWith('custom_')) {
                customIds.add(m.instrumentId);
            }
        });

        customIds.forEach(id => {
            const musician = state.musicians.find(m => m.instrumentId === id);
            if (musician) {
                state.customInstruments.push({
                    id,
                    name: musician.instrumentName,
                    emoji: musician.instrumentEmoji
                });
            }
        });

        renderMusiciansList();
        showScreen('list');
    }
}

function confirmDeleteList(listId, listName) {
    document.getElementById('confirm-title').textContent = 'Supprimer la liste ?';
    document.getElementById('confirm-message').textContent =
        `Voulez-vous vraiment supprimer "${listName}" ?`;

    document.getElementById('btn-confirm-yes').textContent = 'Supprimer';
    document.getElementById('btn-confirm-yes').onclick = () => {
        deleteList(listId);
        closeConfirmModal();
        loadSavedLists();
    };

    document.getElementById('btn-confirm-no').textContent = 'Annuler';

    document.getElementById('modal-confirm').classList.add('active');
}

function deleteList(listId) {
    const lists = getListsFromStorage();
    const filtered = lists.filter(l => l.id !== listId);
    saveListsToStorage(filtered);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}
