/**
 * THE Generals 
 * Logic for Flashcard App
 * Includes: Persistence, Animations, Filtering, and Dynamic Images
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration & State ---
    const STORAGE_KEY = 'gilded_flashcards_v1';
    let currentFilter = 'all';

    // 10 Unique General Knowledge Items (Default Set)
    const defaultDeck = [
        {
            id: 1,
            front: "What is the 'Baader-Meinhof Phenomenon'?",
            back: "The frequency illusion – the phenomenon where something you recently learned suddenly appears 'everywhere'.",
            keyword: "illusion",
            mastered: false
        },
        {
            id: 2,
            front: "Which country has the most time zones?",
            back: "France. Including its overseas territories, it covers 12 different time zones.",
            keyword: "France",
            mastered: false
        },
        {
            id: 3,
            front: "What does 'Petrichor' refer to?",
            back: "The pleasant, earthy scent produced when rain falls on dry soil.",
            keyword: "Rain",
            mastered: false
        },
        {
            id: 4,
            front: "Who is considered the first computer programmer?",
            back: "Ada Lovelace. She wrote the first algorithm intended to be processed by a machine.",
            keyword: "Computer",
            mastered: false
        },
        {
            id: 5,
            front: "Explain the 'Ship of Theseus' paradox.",
            back: "A thought experiment asking if an object that has had all of its components replaced remains the same object.",
            keyword: "Ship",
            mastered: false
        },
        {
            id: 6,
            front: "What is the only planet in our solar system not named after a deity?",
            back: "Earth. All others are named after Roman or Greek gods and goddesses.",
            keyword: "Earth",
            mastered: false
        },
        {
            id: 7,
            front: "What is 'Jamais Vu'?",
            back: "The opposite of Déjà Vu; the eerie feeling that a familiar situation or word is actually new or unfamiliar.",
            keyword: "Confusion",
            mastered: false
        },
        {
            id: 8,
            front: "How long is a 'Jiffy' in physics?",
            back: "It is the time it takes light to travel one centimeter in a vacuum (approx 33.3564 picoseconds).",
            keyword: "Light",
            mastered: false
        },
        {
            id: 9,
            front: "What is the 'Pygmalion Effect'?",
            back: "A psychological phenomenon where higher expectations placed upon individuals lead to an increase in performance.",
            keyword: "Growth",
            mastered: true // One pre-mastered for demo
        },
        {
            id: 10,
            front: "Which art movement is Salvador Dalí most associated with?",
            back: "Surrealism. A movement seeking to release the creative potential of the unconscious mind.",
            keyword: "Art",
            mastered: false
        }
    ];

    // Load from LocalStorage or use Default
    let cards = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultDeck;

    // --- DOM Elements ---
    const grid = document.getElementById('flashcard-grid');
    const emptyState = document.getElementById('empty-state');
    const progressFill = document.getElementById('progress-fill');
    const masteredCountEl = document.getElementById('mastered-count');
    const totalCountEl = document.getElementById('total-count');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Modal Elements
    const modalOverlay = document.getElementById('modal-overlay');
    const createBtn = document.getElementById('create-btn');
    const closeModal = document.querySelector('.close-modal');
    const cardForm = document.getElementById('card-form');

    // FIX: Define audio elements here
    const flipAudio = document.getElementById('sfx-flip');
    const successAudio = document.getElementById('sfx-success');


    // --- Core Functions ---

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
        updateStats();
    }

    function updateStats() {
        const total = cards.length;
        const mastered = cards.filter(c => c.mastered).length;
        const percent = total === 0 ? 0 : (mastered / total) * 100;

        masteredCountEl.textContent = mastered;
        totalCountEl.textContent = total;
        progressFill.style.width = `${percent}%`;
    }

    function getImageUrl(keyword) {
        // Using loremflickr for reliable, free placeholders based on keywords
        return `https://loremflickr.com/400/400/${encodeURIComponent(keyword)}?lock=${Math.floor(Math.random() * 1000)}`;
    }

    function render() {
        grid.innerHTML = '';
        
        const filtered = cards.filter(card => {
            if (currentFilter === 'mastered') return card.mastered;
            if (currentFilter === 'learning') return !card.mastered;
            return true;
        });

        if (filtered.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }

        filtered.forEach(card => {
            const cardEl = document.createElement('div');
            cardEl.className = 'card-container';
            
            // Set background image logic
            const bgImage = card.keyword ? `url('${getImageUrl(card.keyword)}')` : 'none';

            cardEl.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">
                        <h3>Question</h3>
                        <p>${card.front}</p>
                    </div>
                    <div class="card-back" style="background-image: ${bgImage}">
                        <div class="card-back-overlay">
                            <h3>Answer</h3>
                            <p>${card.back}</p>
                            <button class="master-check-btn ${card.mastered ? 'is-mastered' : ''}" data-id="${card.id}">
                                ${card.mastered ? '<i class="fa-solid fa-check"></i> Mastered' : 'Mark as Mastered'}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Flip Logic
            cardEl.addEventListener('click', (e) => {
                // Don't flip if clicking the button
                if (e.target.closest('.master-check-btn')) return;
                
                cardEl.classList.toggle('flipped');
                playSound(flipAudio);
            });

            // Master Button Logic
            const masterBtn = cardEl.querySelector('.master-check-btn');
            masterBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Stop bubble
                toggleMaster(card.id);
            });

            grid.appendChild(cardEl);
        });

        updateStats();
    }

    function toggleMaster(id) {
        const card = cards.find(c => c.id === id);
        if (card) {
            card.mastered = !card.mastered;
            if(card.mastered) playSound(successAudio); // Uses the now-defined successAudio
            save();
            render(); // Re-render to update UI state and progress bar
        }
    }

    function playSound(audioEl) {
        if (audioEl) {
            audioEl.currentTime = 0;
            // The catch handles instances where the browser blocks sound until a user interacts
            audioEl.play().catch(err => console.log('Audio play blocked: user interaction needed first')); 
        }
    }

    // --- Event Listeners ---

    // Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            render();
        });
    });

    // Modal Handling
    createBtn.addEventListener('click', () => {
        modalOverlay.style.display = 'flex';
    });

    closeModal.addEventListener('click', () => {
        modalOverlay.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modalOverlay) modalOverlay.style.display = 'none';
    });

    // New Card Form
    cardForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const front = document.getElementById('input-front').value;
        const back = document.getElementById('input-back').value;
        const keyword = document.getElementById('input-keyword').value;

        if (front && back) {
            const newCard = {
                id: Date.now(),
                front,
                back,
                keyword: keyword || 'abstract',
                mastered: false
            };
            cards.push(newCard);
            save();
            render();
            
            // Reset and Close
            cardForm.reset();
            modalOverlay.style.display = 'none';
        }
    });

    // Initial Render
    render();
});