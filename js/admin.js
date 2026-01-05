// Admin dashboard functionality - Updated for CDN compatibility
document.addEventListener('DOMContentLoaded', async function() {
    // Check Firebase is loaded
    if (typeof firebase === 'undefined' || !window.db) {
        console.error('Firebase not loaded');
        return;
    }
    
    // Check authentication
    if (!window.authFunctions || !window.authFunctions.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize dashboard
    await initializeDashboard();
});

async function initializeDashboard() {
    try {
        // Load sermons and events
        await Promise.all([
            loadSermons(),
            loadEvents()
        ]);
        
        // Update statistics
        updateStatistics();
        
        // Set up event listeners
        setupEventListeners();
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        alert('Error loading dashboard data. Please refresh the page.');
    }
}

async function loadSermons() {
    try {
        const sermonsSnapshot = await db.collection('sermons')
            .orderBy('date', 'desc')
            .limit(10)
            .get();
        
        const tableBody = document.getElementById('sermonsTableBody');
        if (!tableBody) return;
        
        // Clear loading state
        tableBody.innerHTML = '';
        
        if (sermonsSnapshot.empty) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem;">
                        No sermons found. Add your first sermon!
                    </td>
                </tr>
            `;
            return;
        }
        
        sermonsSnapshot.forEach(doc => {
            const sermon = doc.data();
            const row = createSermonRow(doc.id, sermon);
            tableBody.appendChild(row);
        });
        
        // Update count
        document.getElementById('sermon-count').textContent = sermonsSnapshot.size;
        
    } catch (error) {
        console.error('Error loading sermons:', error);
        const tableBody = document.getElementById('sermonsTableBody');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: #dc3545;">
                        Error loading sermons. Please try again.
                    </td>
                </tr>
            `;
        }
    }
}

function createSermonRow(id, sermon) {
    const row = document.createElement('tr');
    const date = sermon.date ? (sermon.date.toDate ? sermon.date.toDate() : new Date(sermon.date)) : new Date();
    
    row.innerHTML = `
        <td>${sermon.title || 'Untitled Sermon'}</td>
        <td>${sermon.series || '—'}</td>
        <td>${formatDate(date)}</td>
        <td><span class="status-badge status-${sermon.status || 'draft'}">${sermon.status || 'draft'}</span></td>
        <td>${sermon.views || 0}</td>
        <td>
            <div class="action-buttons">
                <button class="action-btn edit" data-id="${id}">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83l3.75 3.75l1.83-1.83z"/>
                    </svg>
                </button>
                <button class="action-btn delete" data-id="${id}">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                </button>
            </div>
        </td>
    `;
    
    return row;
}

async function loadEvents() {
    try {
        const eventsSnapshot = await db.collection('events')
            .where('date', '>=', new Date())
            .orderBy('date')
            .limit(10)
            .get();
        
        const tableBody = document.getElementById('eventsTableBody');
        if (!tableBody) return;
        
        // Clear loading state
        tableBody.innerHTML = '';
        
        if (eventsSnapshot.empty) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem;">
                        No upcoming events found. Add your first event!
                    </td>
                </tr>
            `;
            return;
        }
        
        eventsSnapshot.forEach(doc => {
            const event = doc.data();
            const row = createEventRow(doc.id, event);
            tableBody.appendChild(row);
        });
        
        // Update count
        document.getElementById('event-count').textContent = eventsSnapshot.size;
        
    } catch (error) {
        console.error('Error loading events:', error);
        const tableBody = document.getElementById('eventsTableBody');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: #dc3545;">
                        Error loading events. Please try again.
                    </td>
                </tr>
            `;
        }
    }
}

function createEventRow(id, event) {
    const row = document.createElement('tr');
    const date = event.date ? (event.date.toDate ? event.date.toDate() : new Date(event.date)) : new Date();
    const time = event.time || 'TBD';
    
    row.innerHTML = `
        <td>${event.title || 'Untitled Event'}</td>
        <td>${formatDate(date)} at ${time}</td>
        <td>${event.location || 'TBD'}</td>
        <td>${event.rsvps || 0}</td>
        <td><span class="status-badge status-${event.status || 'draft'}">${event.status || 'draft'}</span></td>
        <td>
            <div class="action-buttons">
                <button class="action-btn edit" data-id="${id}">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83l3.75 3.75l1.83-1.83z"/>
                    </svg>
                </button>
                <button class="action-btn delete" data-id="${id}">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                </button>
            </div>
        </td>
    `;
    
    return row;
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function updateStatistics() {
    // In a real implementation, you would fetch actual statistics
    const userCount = Math.floor(Math.random() * 50) + 20;
    document.getElementById('user-count').textContent = userCount;
}

function setupEventListeners() {
    // Sermon modal
    const addSermonBtn = document.getElementById('addSermonBtn');
    const sermonModal = document.getElementById('sermonModal');
    const closeSermonModal = document.getElementById('closeSermonModal');
    const cancelSermonBtn = document.getElementById('cancelSermonBtn');
    const sermonForm = document.getElementById('sermonForm');
    
    if (addSermonBtn) {
        addSermonBtn.addEventListener('click', () => {
            document.getElementById('sermonModalTitle').textContent = 'Add New Sermon';
            sermonForm.reset();
            sermonModal.classList.add('show');
        });
    }
    
    if (closeSermonModal) {
        closeSermonModal.addEventListener('click', () => {
            sermonModal.classList.remove('show');
        });
    }
    
    if (cancelSermonBtn) {
        cancelSermonBtn.addEventListener('click', () => {
            sermonModal.classList.remove('show');
        });
    }
    
    if (sermonForm) {
        sermonForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveSermon();
        });
    }
    
    // Event modal
    const addEventBtn = document.getElementById('addEventBtn');
    const eventModal = document.getElementById('eventModal');
    const closeEventModal = document.getElementById('closeEventModal');
    const cancelEventBtn = document.getElementById('cancelEventBtn');
    const eventForm = document.getElementById('eventForm');
    
    if (addEventBtn) {
        addEventBtn.addEventListener('click', () => {
            document.getElementById('eventModalTitle').textContent = 'Add New Event';
            eventForm.reset();
            eventModal.classList.add('show');
        });
    }
    
    if (closeEventModal) {
        closeEventModal.addEventListener('click', () => {
            eventModal.classList.remove('show');
        });
    }
    
    if (cancelEventBtn) {
        cancelEventBtn.addEventListener('click', () => {
            eventModal.classList.remove('show');
        });
    }
    
    if (eventForm) {
        eventForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveEvent();
        });
    }
    
    // Table action buttons
    document.addEventListener('click', async (e) => {
        // Edit sermon
        if (e.target.closest('.action-btn.edit') && e.target.closest('[data-id]')) {
            const id = e.target.closest('[data-id]').dataset.id;
            await editSermon(id);
        }
        
        // Delete sermon
        if (e.target.closest('.action-btn.delete') && e.target.closest('[data-id]')) {
            const id = e.target.closest('[data-id]').dataset.id;
            if (confirm('Are you sure you want to delete this sermon?')) {
                await deleteSermon(id);
            }
        }
    });
}

async function saveSermon() {
    try {
        const sermonData = {
            title: document.getElementById('sermonTitle').value,
            series: document.getElementById('sermonSeries').value,
            date: new Date(document.getElementById('sermonDate').value),
            speaker: document.getElementById('sermonSpeaker').value,
            description: document.getElementById('sermonDescription').value,
            videoUrl: document.getElementById('sermonVideoUrl').value,
            audioUrl: document.getElementById('sermonAudioUrl').value,
            status: document.getElementById('sermonStatus').value,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Show loading
        const saveBtn = document.getElementById('saveSermonBtn');
        const originalText = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
        
        // Save to Firestore
        await db.collection('sermons').add(sermonData);
        
        // Close modal and refresh
        document.getElementById('sermonModal').classList.remove('show');
        await loadSermons();
        
        // Reset button
        saveBtn.disabled = false;
        saveBtn.textContent = originalText;
        
        alert('Sermon saved successfully!');
        
    } catch (error) {
        console.error('Error saving sermon:', error);
        alert('Error saving sermon. Please try again.');
        
        // Reset button
        const saveBtn = document.getElementById('saveSermonBtn');
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Sermon';
    }
}

async function saveEvent() {
    try {
        const eventData = {
            title: document.getElementById('eventTitle').value,
            date: new Date(document.getElementById('eventDate').value),
            time: document.getElementById('eventTime').value,
            endDate: document.getElementById('eventEndDate').value ? new Date(document.getElementById('eventEndDate').value) : null,
            endTime: document.getElementById('eventEndTime').value,
            location: document.getElementById('eventLocation').value,
            category: document.getElementById('eventCategory').value,
            description: document.getElementById('eventDescription').value,
            imageUrl: document.getElementById('eventImageUrl').value,
            status: document.getElementById('eventStatus').value,
            rsvps: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Show loading
        const saveBtn = document.getElementById('saveEventBtn');
        const originalText = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
        
        // Save to Firestore
        await db.collection('events').add(eventData);
        
        // Close modal and refresh
        document.getElementById('eventModal').classList.remove('show');
        await loadEvents();
        
        // Reset button
        saveBtn.disabled = false;
        saveBtn.textContent = originalText;
        
        alert('Event saved successfully!');
        
    } catch (error) {
        console.error('Error saving event:', error);
        alert('Error saving event. Please try again.');
        
        // Reset button
        const saveBtn = document.getElementById('saveEventBtn');
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Event';
    }
}

async function editSermon(id) {
    try {
        const sermonDoc = await db.collection('sermons').doc(id).get();
        if (!sermonDoc.exists) {
            alert('Sermon not found!');
            return;
        }
        
        const sermon = sermonDoc.data();
        
        // Populate form
        document.getElementById('sermonModalTitle').textContent = 'Edit Sermon';
        document.getElementById('sermonTitle').value = sermon.title || '';
        document.getElementById('sermonSeries').value = sermon.series || '';
        document.getElementById('sermonDate').value = sermon.date ? sermon.date.toDate().toISOString().split('T')[0] : '';
        document.getElementById('sermonSpeaker').value = sermon.speaker || '';
        document.getElementById('sermonDescription').value = sermon.description || '';
        document.getElementById('sermonVideoUrl').value = sermon.videoUrl || '';
        document.getElementById('sermonAudioUrl').value = sermon.audioUrl || '';
        document.getElementById('sermonStatus').value = sermon.status || 'draft';
        
        // Store the ID for updating
        const form = document.getElementById('sermonForm');
        form.dataset.editId = id;
        
        // Show modal
        document.getElementById('sermonModal').classList.add('show');
        
    } catch (error) {
        console.error('Error loading sermon for edit:', error);
        alert('Error loading sermon. Please try again.');
    }
}

async function deleteSermon(id) {
    try {
        await db.collection('sermons').doc(id).delete();
        await loadSermons();
        alert('Sermon deleted successfully!');
    } catch (error) {
        console.error('Error deleting sermon:', error);
        alert('Error deleting sermon. Please try again.');
    }
}