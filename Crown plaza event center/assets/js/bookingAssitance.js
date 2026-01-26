document.querySelectorAll('.next-btn').forEach(button => {
    button.addEventListener('click', () => {
        const currentStep = button.closest('.step');
        const nextStep = currentStep.nextElementSibling;
        currentStep.classList.add('d-none');
        nextStep.classList.remove('d-none');
        // Update Progress Bar
        document.getElementById('booking-progress').style.width = '66%';
    });
});

document.querySelectorAll('.prev-btn').forEach(button => {
    button.addEventListener('click', () => {
        const currentStep = button.closest('.step');
        const prevStep = currentStep.previousElementSibling;
        currentStep.classList.add('d-none');
        prevStep.classList.remove('d-none');
        // Update Progress Bar
        document.getElementById('booking-progress').style.width = '33%';
    });
});

document.getElementById('bookingForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Collect Data
    const event = document.querySelector('input[name="event_type"]:checked').value;
    const date = document.getElementById('event_date').value;
    const guests = document.getElementById('guest_count').value;
    const phone = "2347088223918"; // REPLACE WITH THE MANAGER'S WHATSAPP NUMBER

    // Format WhatsApp Message
    const message = `Hello Crown Plaza Management, I am interested in booking your hall.%0A%0A*Event Type:* ${event}%0A*Date:* ${date}%0A*Guest Count:* ${guests}%0A%0APlease send me a price quote.`;

    // Redirect to WhatsApp
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
});



const waBtn = document.getElementById('wa-toggle-btn');
const waPopup = document.getElementById('whatsapp-popup');
const closeBtn = document.getElementById('close-popup');

// Toggle the form when clicking the WA button
waBtn.addEventListener('click', () => {
    waPopup.classList.toggle('d-none');
});

// Close the form
closeBtn.addEventListener('click', () => {
    waPopup.classList.add('d-none');
});

// Handle Form Submission
document.getElementById('pop-up-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const event = document.getElementById('pop-event').value;
    const date = document.getElementById('pop-date').value;
    const phone = "2348000000000"; // MANAGER'S NUMBER

    const text = `Hello, I want to inquire about a ${event} for the date: ${date}. Is the hall available?`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
});