// TVS Real Estate - Main JS

// Gallery image switch
document.addEventListener('click', function (e) {
    if (e.target.closest('.thumb-strip img')) {
        const img = e.target.closest('.thumb-strip img');
        document.querySelectorAll('.thumb-strip img').forEach(i => i.classList.remove('active'));
        img.classList.add('active');
        const main = document.querySelector('.main-image');
        if (main) main.src = img.src;
    }
});

// EMI Calculator
function calcEMI() {
    const p = parseFloat(document.getElementById('loanAmount')?.value || 0);
    const r = parseFloat(document.getElementById('interestRate')?.value || 0) / 12 / 100;
    const n = parseFloat(document.getElementById('tenure')?.value || 0) * 12;
    if (!p || !r || !n) return;
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    const interest = total - p;
    document.getElementById('emiResult').textContent = '₹' + Math.round(emi).toLocaleString('en-IN');
    document.getElementById('totalAmount').textContent = '₹' + Math.round(total).toLocaleString('en-IN');
    document.getElementById('totalInterest').textContent = '₹' + Math.round(interest).toLocaleString('en-IN');
    const pct = Math.round((p / total) * 100);
    const el = document.getElementById('principalBar');
    if (el) el.style.width = pct + '%';
    const el2 = document.getElementById('interestBar');
    if (el2) el2.style.width = (100 - pct) + '%';
}

['loanAmount', 'interestRate', 'tenure'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', function () {
            const disp = document.getElementById(id + 'Display');
            if (disp) {
                if (id === 'loanAmount') disp.textContent = '₹' + parseFloat(this.value).toLocaleString('en-IN');
                else if (id === 'interestRate') disp.textContent = this.value + '%';
                else if (id === 'tenure') disp.textContent = this.value + ' Yrs';
            }
            calcEMI();
        });
    }
});

// Sticky navbar scroll behavior
window.addEventListener('scroll', function () {
    const nav = document.querySelector('.tvs-navbar');
    if (nav) {
        if (window.scrollY > 80) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
    }
});

// Enquiry form
const enquiryForm = document.getElementById('enquiryForm');
if (enquiryForm) {
    enquiryForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const btn = this.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Sending...';
        const data = {
            propertyId: parseInt(document.getElementById('propId').value),
            name: document.getElementById('enqName').value,
            email: document.getElementById('enqEmail').value,
            phone: document.getElementById('enqPhone').value,
            message: document.getElementById('enqMessage').value
        };
        try {
            const res = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            if (res.ok) {
                document.getElementById('enquirySuccess').classList.remove('d-none');
                enquiryForm.reset();
            }
        } catch { }
        btn.disabled = false;
        btn.textContent = 'Send Enquiry';
    });
}

// Counter animation
function animateCounters() {
    document.querySelectorAll('.stat-num[data-target]').forEach(el => {
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current.toLocaleString('en-IN') + (el.dataset.suffix || '');
            if (current >= target) clearInterval(timer);
        }, 25);
    });
}

const statsSection = document.querySelector('.tvs-stats-banner');
if (statsSection) {
    const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) { animateCounters(); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(statsSection);
}
