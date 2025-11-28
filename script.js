// متغیرهای全局
let peopleData = [];
let companiesData = [];
let newsData = [];

// بارگذاری داده‌ها
async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        peopleData = data.people;
        companiesData = data.companies;
        newsData = data.news;
        
        renderPeople();
        renderCompanies();
        renderNews();
        populateFilters();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// نمایش افراد
function renderPeople(people = peopleData) {
    const grid = document.getElementById('peopleGrid');
    
    if (people.length === 0) {
        grid.innerHTML = '<p class="no-results">نتیجه‌ای یافت نشد</p>';
        return;
    }
    
    grid.innerHTML = people.map(person => {
        const company = companiesData.find(c => c.id === person.companyId);
        const twitter = person.twitter;
        
        return `
            <div class="person-card">
                <div class="person-header">
                    <img src="${person.profileImage}" alt="${person.firstName} ${person.lastName}" class="person-avatar">
                    <div class="person-info">
                        <h3>${person.firstName} ${person.lastName}</h3>
                        <div class="person-position">${person.position} - ${company.name}</div>
                    </div>
                </div>
                
                <div class="person-details">
                    <div><strong>نام انگلیسی:</strong> ${person.firstNameEn} ${person.lastNameEn}</div>
                    <div><strong>شماره سیم کارت:</strong> ${person.whiteSim.number}</div>
                </div>
                
                ${twitter ? `
                <div class="twitter-info">
                    <div class="twitter-header">
                        <strong>@${twitter.username}</strong>
                        ${twitter.verified ? '<span class="verified-badge">✓</span>' : ''}
                    </div>
                    <div class="twitter-stats">
                        <div>عضویت: ${formatDate(twitter.dateJoined)}</div>
                        <div>موقعیت: ${twitter.accountBasedIn}</div>
                        <div>نام کاربری تغییر کرده: ${twitter.usernameChanged ? 'بله' : 'خیر'}</div>
                        <div>اتصال از: ${twitter.connectedVia}</div>
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// نمایش شرکت‌ها
function renderCompanies() {
    const grid = document.getElementById('companiesGrid');
    
    grid.innerHTML = companiesData.map(company => {
        const companyPeople = peopleData.filter(p => p.companyId === company.id);
        
        return `
            <div class="company-card" onclick="viewCompany(${company.id})">
                <img src="${company.logo}" alt="${company.name}" class="company-logo">
                <h3>${company.name}</h3>
                <p>${companyPeople.length} نفر</p>
            </div>
        `;
    }).join('');
}

// نمایش اخبار
function renderNews() {
    const grid = document.getElementById('newsGrid');
    
    grid.innerHTML = newsData.map(item => `
        <div class="news-card">
            <h3>${item.title}</h3>
            <p>${item.excerpt}</p>
            <small>${formatDate(item.date)}</small>
        </div>
    `).join('');
}

// پر کردن فیلترها
function populateFilters() {
    const companyFilter = document.getElementById('companyFilter');
    
    companiesData.forEach(company => {
        const option = document.createElement('option');
        option.value = company.id;
        option.textContent = company.name;
        companyFilter.appendChild(option);
    });
}

// جستجو
function searchPeople() {
    const searchTerm = document.getElementById('globalSearch').value.toLowerCase();
    const companyFilter = document.getElementById('companyFilter').value;
    const verifiedFilter = document.getElementById('verifiedFilter').value;
    
    let filtered = peopleData.filter(person => {
        const matchesSearch = 
            person.firstName.toLowerCase().includes(searchTerm) ||
            person.lastName.toLowerCase().includes(searchTerm) ||
            person.firstNameEn.toLowerCase().includes(searchTerm) ||
            person.lastNameEn.toLowerCase().includes(searchTerm) ||
            person.position.toLowerCase().includes(searchTerm);
        
        const matchesCompany = !companyFilter || person.companyId == companyFilter;
        const matchesVerified = !verifiedFilter || 
            (verifiedFilter === 'verified' && person.twitter?.verified) ||
            (verifiedFilter === 'unverified' && !person.twitter?.verified);
        
        return matchesSearch && matchesCompany && matchesVerified;
    });
    
    renderPeople(filtered);
}

// مشاهده صفحه شرکت
function viewCompany(companyId) {
    window.location.href = `pages/company.html?id=${companyId}`;
}

// فرمت تاریخ
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fa-IR', options);
}

// بارگذاری اولیه
document.addEventListener('DOMContentLoaded', loadData);

// جستجوی لحظه‌ای
document.getElementById('globalSearch').addEventListener('input', searchPeople);
document.getElementById('companyFilter').addEventListener('change', searchPeople);
document.getElementById('verifiedFilter').addEventListener('change', searchPeople);