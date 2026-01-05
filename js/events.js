// Events functionality - CDN compatible
document.addEventListener('DOMContentLoaded', function() {
    // Load events from Firestore
    if (typeof firebase !== 'undefined' && window.db) {
        loadEvents();
    } else {
        console.error('Firebase not loaded');
    }
    
    async function loadEvents() {
        try {
            const eventsContainer = document.getElementById('events-container');
            if (!eventsContainer) return;
            
            // Show loading state
            eventsContainer.innerHTML = `
                <div class="loading-state" style="text-align: center; padding: 2rem;">
                    <div class="loading-spinner" style="display: inline-block; width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite;"></div>
                    <p>Loading events...</p>
                </div>
            `;
            
            // Get events from Firestore
            const eventsSnapshot = await db.collection('events')
                .where('date', '>=', new Date())
                .orderBy('date')
                .limit(3)
                .get();
            
            if (eventsSnapshot.empty) {
                eventsContainer.innerHTML = `
                    <div class="no-events" style="text-align: center; padding: 2rem;">
                        <h3>No upcoming events</h3>
                        <p>Check back later for upcoming events</p>
                    </div>
                `;
                return;
            }
            
            // Clear loading state
            eventsContainer.innerHTML = '';
            
            // Render events
            eventsSnapshot.forEach(doc => {
                const event = { id: doc.id, ...doc.data() };
                eventsContainer.appendChild(createEventCard(event));
            });
            
        } catch (error) {
            console.error('Error loading events:', error);
            const eventsContainer = document.getElementById('events-container');
            if (eventsContainer) {
                eventsContainer.innerHTML = `
                    <div class="error-state" style="text-align: center; padding: 2rem; color: #dc3545;">
                        <h3>Error loading events</h3>
                        <p>Please try again later</p>
                    </div>
                `;
            }
        }
    }
    
    function createEventCard(event) {
        let eventDate;
        if (event.date && event.date.toDate) {
            eventDate = event.date.toDate();
        } else if (event.date) {
            eventDate = new Date(event.date);
        } else {
            eventDate = new Date();
        }
        
        const formattedDate = formatDate(eventDate);
        
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
            <div class="event-header">
                <span class="event-date">${formattedDate.day}</span>
                <span class="event-month">${formattedDate.month}</span>
            </div>
            <div class="event-content">
                <div class="event-time">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7l-.8 1.3z"/>
                    </svg>
                    ${formattedDate.time}
                </div>
                <h3 class="event-title">${event.title || 'Event'}</h3>
                <div class="event-location">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    ${event.location || 'Main Sanctuary'}
                </div>
                <p class="event-description">${event.description || 'Join us for this special gathering.'}</p>
                <button class="btn btn-primary btn-rsvp" data-event-id="${event.id}">
                    RSVP Now
                </button>
            </div>
        `;
        
        // Add RSVP functionality
        const rsvpBtn = card.querySelector('.btn-rsvp');
        rsvpBtn.addEventListener('click', () => handleRSVP(event.id));
        
        return card;
    }
    
    function formatDate(date) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const day = date.getDate();
        const month = months[date.getMonth()];
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        return { day, month, time };
    }
    
    async function handleRSVP(eventId) {
        if (!auth || !auth.currentUser) {
            alert('Please login to RSVP for events.');
            return;
        }
        
        try {
            const rsvpData = {
                userId: auth.currentUser.uid,
                eventId: eventId,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            };
            
            await db.collection('rsvps').add(rsvpData);
            alert('Thank you for your RSVP!');
        } catch (error) {
            console.error('Error saving RSVP:', error);
            alert('Error saving RSVP. Please try again.');
        }
    }
});