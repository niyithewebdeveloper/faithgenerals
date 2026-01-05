// Sermons page functionality - CDN compatible
document.addEventListener('DOMContentLoaded', function() {
    // Filter functionality
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // In a real implementation, this would filter the sermons
            console.log('Filtering by:', this.dataset.filter);
            
            // Load sermons based on filter
            loadSermonsByFilter(this.dataset.filter);
        });
    });
    
    // Play button functionality
    document.querySelectorAll('.play-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const sermonTitle = this.closest('.sermon-card-compact').querySelector('.sermon-title-compact').textContent;
            alert('Playing: ' + sermonTitle + '\n\nVideo player would open here. Integration with media service required.');
        });
    });
    
    // Pagination functionality
    document.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.page-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            if (this.textContent === '→') {
                // Next page
                console.log('Loading next page');
                return;
            }
            
            console.log('Loading page:', this.textContent);
            loadSermonsPage(parseInt(this.textContent));
        });
    });
    
    // Subscribe form
    const subscribeForm = document.querySelector('.subscribe-form');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = this.querySelector('.subscribe-input').value;
            
            // Show loading state
            const submitBtn = this.querySelector('.btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Subscribing...';
            submitBtn.disabled = true;
            
            try {
                // Save to Firestore if available
                if (typeof firebase !== 'undefined' && window.db) {
                    await db.collection('subscribers').add({
                        email: email,
                        subscribedAt: firebase.firestore.FieldValue.serverTimestamp(),
                        active: true
                    });
                }
                
                alert('Thank you for subscribing! You will receive weekly sermon updates.');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                this.reset();
            } catch (error) {
                console.error('Error subscribing:', error);
                alert('Error subscribing. Please try again.');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Load initial sermons
    loadSermonsByFilter('all');
});

async function loadSermonsByFilter(filter) {
    try {
        const sermonsContainer = document.getElementById('sermons-container');
        if (!sermonsContainer) return;
        
        // Show loading
        sermonsContainer.innerHTML = `
            <div style="text-align: center; padding: 2rem; grid-column: 1 / -1;">
                <div class="loading-spinner" style="display: inline-block; width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <p>Loading sermons...</p>
            </div>
        `;
        
        // Load from Firebase if available
        if (typeof firebase !== 'undefined' && window.db) {
            await loadSermonsFromFirebase(filter);
        } else {
            // Fallback to sample data
            setTimeout(() => {
                loadSampleSermons();
            }, 1000);
        }
        
    } catch (error) {
        console.error('Error loading sermons:', error);
        const sermonsContainer = document.getElementById('sermons-container');
        if (sermonsContainer) {
            sermonsContainer.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #dc3545; grid-column: 1 / -1;">
                    <h3>Error loading sermons</h3>
                    <p>Please try again later</p>
                </div>
            `;
        }
    }
}

async function loadSermonsFromFirebase(filter) {
    try {
        const sermonsContainer = document.getElementById('sermons-container');
        let query = db.collection('sermons');
        
        // Apply filters
        if (filter === 'recent') {
            query = query.orderBy('date', 'desc');
        } else if (filter === 'series') {
            // You would need a 'series' field in your Firestore documents
            query = query.where('series', '!=', '');
        }
        
        const sermonsSnapshot = await query.limit(12).get();
        
        sermonsContainer.innerHTML = '';
        
        if (sermonsSnapshot.empty) {
            sermonsContainer.innerHTML = `
                <div style="text-align: center; padding: 2rem; grid-column: 1 / -1;">
                    <h3>No sermons found</h3>
                    <p>Check back later for new sermons</p>
                </div>
            `;
            return;
        }
        
        sermonsSnapshot.forEach(doc => {
            const sermon = doc.data();
            const sermonElement = createSermonElement(sermon);
            sermonsContainer.appendChild(sermonElement);
        });
        
    } catch (error) {
        console.error('Error loading from Firebase:', error);
        throw error;
    }
}

function loadSampleSermons() {
    const sermonsContainer = document.getElementById('sermons-container');
    
    // Sample sermon data
    const sampleSermons = [
        {
            series: "Kingdom Living",
            title: "Walking in Spiritual Authority",
            date: "December 10, 2024",
            description: "Understanding and exercising the authority given to believers through Christ.",
            likes: 124,
            views: 1200,
            comments: 45
        },
        {
            series: "Faith Heroes",
            title: "Abraham: The Father of Faith",
            date: "December 3, 2024",
            description: "Learning from Abraham's journey of faith and obedience.",
            likes: 98,
            views: 1100,
            comments: 32
        },
        {
            series: "Prayer Power",
            title: "The Power of Persistent Prayer",
            date: "November 26, 2024",
            description: "Discovering the transformative power of consistent prayer.",
            likes: 156,
            views: 1500,
            comments: 67
        }
    ];
    
    sermonsContainer.innerHTML = '';
    
    sampleSermons.forEach((sermon, index) => {
        const sermonElement = createSermonElement(sermon, index);
        sermonsContainer.appendChild(sermonElement);
    });
}

function createSermonElement(sermon, index = 0) {
    const sermonCard = document.createElement('div');
    sermonCard.className = 'sermon-card-compact';
    sermonCard.style.opacity = '0';
    sermonCard.style.transform = 'translateY(20px)';
    sermonCard.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
    
    setTimeout(() => {
        sermonCard.style.opacity = '1';
        sermonCard.style.transform = 'translateY(0)';
    }, 100);
    
    sermonCard.innerHTML = `
        <div class="sermon-thumbnail">
            <div class="play-btn">
                <svg viewBox="0 0 24 24">
                    <path fill="currentColor" d="M8 5v14l11-7z"/>
                </svg>
            </div>
        </div>
        <div class="sermon-info">
            <span class="sermon-series">${sermon.series || 'General'}</span>
            <h3 class="sermon-title-compact">${sermon.title || 'Untitled Sermon'}</h3>
            <div class="sermon-date">
                <svg viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7l-.8 1.3z"/>
                </svg>
                ${sermon.date || 'Date not available'}
            </div>
            <p>${sermon.description || 'No description available.'}</p>
            <div class="sermon-stats">
                <div class="stat">
                    <svg viewBox="0 0 24 24" width="16" height="16">
                        <path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                    <span>${sermon.likes || 0}</span>
                </div>
                <div class="stat">
                    <svg viewBox="0 0 24 24" width="16" height="16">
                        <path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5s5 2.24 5 5s-2.24 5-5 5z"/>
                    </svg>
                    <span>${sermon.views || 0}</span>
                </div>
                <div class="stat">
                    <svg viewBox="0 0 24 24" width="16" height="16">
                        <path fill="currentColor" d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3C4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5C22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1l-.1-.1C7.14 14.24 4 11.39 4 8.5C4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5c0 2.89-3.14 5.74-7.9 10.05z"/>
                    </svg>
                    <span>${sermon.comments || 0}</span>
                </div>
            </div>
        </div>
    `;
    
    return sermonCard;
}

function loadSermonsPage(page) {
    console.log('Loading page:', page);
    // Implement pagination logic here
}