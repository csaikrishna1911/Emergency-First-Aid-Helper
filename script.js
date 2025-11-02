const emergencies = [
    {
        id: 'burns',
        title: 'Burns',
        description: 'First aid for minor to severe burns',
        icon: '🔥',
        steps: [
            'Cool the burn under cool (not cold) running water for at least 10-20 minutes',
            'Remove any clothing or jewelry near the burned area (unless stuck to the skin)',
            'Cover the burn with a sterile, non-stick bandage or clean cloth',
            'Take over-the-counter pain medication if needed',
            'Seek medical attention for severe burns, burns on face/hands/feet, or burns larger than 3 inches'
        ]
    },
    {
        id: 'bleeding',
        title: 'Cuts & Bleeding',
        description: 'Stop bleeding and prevent infection',
        icon: '🩹',
        steps: [
            'Wash your hands thoroughly with soap and water',
            'Apply direct pressure with a clean cloth or bandage for several minutes',
            'If blood soaks through, add another layer without removing the first',
            'Once bleeding stops, clean the wound with water and apply antibiotic ointment',
            'Cover with a sterile bandage and change daily. Seek medical help for deep cuts'
        ]
    },
    {
        id: 'fainting',
        title: 'Fainting',
        description: 'Help someone who has fainted',
        icon: '😵',
        steps: [
            'Check if the person is breathing and has a pulse',
            'Lay the person flat on their back and elevate their legs about 12 inches',
            'Loosen any tight clothing around the neck and waist',
            'If the person doesn\'t regain consciousness within 1 minute, call emergency services',
            'Once awake, keep them lying down for a few minutes before slowly helping them sit up'
        ]
    },
    {
        id: 'choking',
        title: 'Choking',
        description: 'Clear airway obstruction quickly',
        icon: '🫁',
        steps: [
            'Encourage the person to cough forcefully if they can breathe or speak',
            'If unable to breathe, perform 5 back blows between shoulder blades with heel of hand',
            'If unsuccessful, perform 5 abdominal thrusts (Heimlich maneuver)',
            'Alternate between 5 back blows and 5 abdominal thrusts until object is dislodged',
            'Call emergency services immediately if choking persists or person becomes unconscious'
        ]
    },
    {
        id: 'snakebite',
        title: 'Snake Bite',
        description: 'Immediate response to venomous bites',
        icon: '🐍',
        steps: [
            'Move away from the snake and keep calm. Note the snake\'s appearance if safe',
            'Keep the bitten area still and lower than the heart level',
            'Remove tight clothing and jewelry before swelling begins',
            'Cover the bite with a clean, dry bandage',
            'Call emergency services immediately. DO NOT cut the wound, apply ice, or use a tourniquet'
        ]
    },
    {
        id: 'heartattack',
        title: 'Heart Attack',
        description: 'Critical response for cardiac emergency',
        icon: '❤️',
        steps: [
            'Call emergency services (112/108) immediately',
            'Have the person sit down, rest, and try to keep calm',
            'Loosen any tight clothing',
            'If the person has prescribed nitroglycerin, help them take it',
            'If trained, begin CPR if person becomes unconscious and stops breathing normally'
        ]
    }
];

let currentEmergency = null;
let isSpeaking = false;
let chatMessages = [
    { text: "Hi! I'm your First Aid Assistant. Ask me about any emergency situation!", sender: 'bot' }
];

// Initialize page
window.addEventListener('DOMContentLoaded', () => {
    renderEmergencies();
    renderChatMessages();
});

// Render emergency cards
function renderEmergencies() {
    const grid = document.getElementById('emergencyGrid');
    grid.innerHTML = '';
    
    emergencies.forEach(emergency => {
        const card = document.createElement('div');
        card.className = 'emergency-card';
        card.onclick = () => openModal(emergency);
        
        card.innerHTML = `
            <div class="emergency-card-header">
                <div class="emergency-icon">
                    <span style="font-size: 24px;">${emergency.icon}</span>
                </div>
                <h3 class="emergency-card-title">${emergency.title}</h3>
            </div>
            <p class="emergency-card-description">${emergency.description}</p>
            <button class="emergency-card-button">View Steps</button>
        `;
        
        grid.appendChild(card);
    });
}

// Filter emergencies
function filterEmergencies() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const grid = document.getElementById('emergencyGrid');
    const noResults = document.getElementById('noResults');
    
    const filtered = emergencies.filter(emergency =>
        emergency.title.toLowerCase().includes(query) ||
        emergency.description.toLowerCase().includes(query)
    );
    
    if (filtered.length === 0) {
        grid.style.display = 'none';
        noResults.style.display = 'block';
        document.getElementById('searchQuery').textContent = query;
    } else {
        grid.style.display = 'grid';
        noResults.style.display = 'none';
        
        grid.innerHTML = '';
        filtered.forEach(emergency => {
            const card = document.createElement('div');
            card.className = 'emergency-card';
            card.onclick = () => openModal(emergency);
            
            card.innerHTML = `
                <div class="emergency-card-header">
                    <div class="emergency-icon">
                        <span style="font-size: 24px;">${emergency.icon}</span>
                    </div>
                    <h3 class="emergency-card-title">${emergency.title}</h3>
                </div>
                <p class="emergency-card-description">${emergency.description}</p>
                <button class="emergency-card-button">View Steps</button>
            `;
            
            grid.appendChild(card);
        });
    }
}

// Modal functions
function openModal(emergency) {
    currentEmergency = emergency;
    const modal = document.getElementById('emergencyModal');
    const title = document.getElementById('modalTitle');
    const steps = document.getElementById('modalSteps');
    
    title.textContent = emergency.title;
    
    steps.innerHTML = '';
    emergency.steps.forEach((step, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step-item';
        stepDiv.innerHTML = `
            <div class="step-number">${index + 1}</div>
            <p class="step-text">${step}</p>
        `;
        steps.appendChild(stepDiv);
    });
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('emergencyModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    if (isSpeaking) {
        window.speechSynthesis.cancel();
        isSpeaking = false;
        updateVoiceButton();
    }
}

// Voice functions
function toggleVoice() {
    if (isSpeaking) {
        stopSpeaking();
    } else {
        speakSteps();
    }
}

function speakSteps() {
    if (!('speechSynthesis' in window)) {
        showToast('Voice feature not supported in this browser', 'error');
        return;
    }
    
    window.speechSynthesis.cancel();
    
    const text = `First aid steps for ${currentEmergency.title}. ${currentEmergency.steps.map((step, i) => `Step ${i + 1}. ${step}`).join('. ')}`;
    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    utterance.onstart = () => {
        isSpeaking = true;
        updateVoiceButton();
    };
    
    utterance.onend = () => {
        isSpeaking = false;
        updateVoiceButton();
    };
    
    utterance.onerror = () => {
        isSpeaking = false;
        updateVoiceButton();
        showToast('Voice feature not available', 'error');
    };
    
    window.speechSynthesis.speak(utterance);
    showToast('Reading steps aloud...', 'success');
}

function stopSpeaking() {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    updateVoiceButton();
}

function updateVoiceButton() {
    const buttonText = document.getElementById('voiceButtonText');
    buttonText.textContent = isSpeaking ? 'Stop Reading' : 'Read Aloud';
}

// Chatbot functions
function toggleChatbot() {
    const button = document.getElementById('chatbotButton');
    const card = document.getElementById('chatbotCard');
    
    if (card.style.display === 'none') {
        card.style.display = 'block';
        button.style.display = 'none';
    } else {
        card.style.display = 'none';
        button.style.display = 'flex';
    }
}

function renderChatMessages() {
    const container = document.getElementById('chatMessages');
    container.innerHTML = '';
    
    chatMessages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${msg.sender}`;
        messageDiv.innerHTML = `<div class="chat-bubble ${msg.sender}">${msg.text}</div>`;
        container.appendChild(messageDiv);
    });
    
    container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    chatMessages.push({ text: message, sender: 'user' });
    input.value = '';
    renderChatMessages();
    
    setTimeout(() => {
        chatMessages.push({
            text: 'Thank you for your question. For accurate medical advice, please consult emergency services or use the emergency guides above.',
            sender: 'bot'
        });
        renderChatMessages();
    }, 1000);
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

// Report form
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('reportForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const emergency = document.getElementById('emergency').value;
            const description = document.getElementById('description').value;
            
            if (!name || !emergency || !description) {
                showToast('Please fill in all fields', 'error');
                return;
            }
            
            showToast('✅ Report submitted successfully', 'success');
            form.reset();
        });
    }
});

// Scroll function
function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}