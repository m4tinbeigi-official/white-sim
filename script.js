// متغیرهای global
let peopleData = [];
let companiesData = [];
let categoriesData = [];
let newsData = [];

// بارگذاری داده‌ها
async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        peopleData = data.people;
        companiesData = data.companies;
        categoriesData = data.categories;
        newsData = data.news;
        
        updateStats();
        renderCategories();
        renderPeople();
        renderCompanies();
        renderNews();
        populateFilters();
        setupMobileMenu();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// به‌روزرسانی آمار
function updateStats() {
    document.getElementById('totalPeople').textContent = peopleData.length;
    document.getElementById('totalCompanies').textContent = companiesData.length;
    document.getElementById('verifiedAccounts').textContent = 
        peopleData.filter(person => person.twitter?.verified).length;
}

// نمایش دسته‌بندی‌ها
function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    
    grid.innerHTML = categoriesData.map(category => {
        const categoryPeople = peopleData.filter(p => p.categoryId === category.id);
        
        return `
            <div class="category-card" onclick="filterByCategory(${category.id})">
                <div class="category-color" style="background-color: ${category.color}"></div>
                <h3>${category.name}</h3>
                <p>${categoryPeople.length} نفر</p>
            </div>
        `;
    }).join('');
}

// نمایش افراد با طراحی جدید و پروفایل توییتر
function renderPeople(people = peopleData) {
    const grid = document.getElementById('peopleGrid');
    
    if (people.length === 0) {
        grid.innerHTML = '<p class="no-results">نتیجه‌ای یافت نشد</p>';
        return;
    }
    
    grid.innerHTML = people.map(person => {
        const company = companiesData.find(c => c.id === person.companyId);
        const category = categoriesData.find(c => c.id === person.categoryId);
        const twitter = person.twitter;
        
        return `
            <div class="person-card">
                ${category ? `<div class="person-category" style="background-color: ${category.color}22; color: ${category.color}">${category.name}</div>` : ''}
                
                <div class="person-header">
                    <img src="${person.profileImage}" alt="${person.firstName} ${person.lastName}" class="person-avatar" onerror="this.src='assets/images/people/default-avatar.png'">
                    <div class="person-main-info">
                        <h3>${person.firstName} ${person.lastName}</h3>
                        <div class="person-position">${person.position}</div>
                        <div class="person-details">
                            <div><strong>نام انگلیسی:</strong> ${person.firstNameEn} ${person.lastNameEn}</div>
                            <div><strong>تاریخ فعال‌سازی:</strong> ${formatDate(person.whiteSim.activationDate)}</div>
                        </div>
                    </div>
                    ${company ? `<img src="${company.logo}" alt="${company.name}" class="person-company-logo" title="${company.name}" onerror="this.style.display='none'">` : ''}
                </div>
                
                ${twitter ? renderTwitterProfile(twitter, person) : ''}
            </div>
        `;
    }).join('');
}

// رندر پروفایل توییتر
function renderTwitterProfile(twitter, person) {
    const showWarning = twitter.showCountryWarning !== false; // پیش‌فرض true
    
    return `
        <div class="twitter-profile">
            <div class="twitter-profile-header">
                <img src="${person.profileImage}" alt="${twitter.displayName}" class="twitter-avatar" onerror="this.src='assets/images/people/default-avatar.png'">
                <div class="twitter-basic-info">
                    <div class="twitter-display-name">
                        ${twitter.displayName}
                        ${twitter.verified ? '<span class="twitter-verified">✓</span>' : ''}
                    </div>
                    <div class="twitter-username">@${twitter.username}</div>
                </div>
            </div>
            
            <div class="twitter-profile-details">
                <div class="twitter-detail-item">
                    <span class="twitter-detail-label">Date joined</span>
                    <span class="twitter-detail-value">${formatTwitterDate(twitter.dateJoined)}</span>
                </div>
                
                <div class="twitter-detail-item">
                    <span class="twitter-detail-label">Account based in</span>
                    <span class="twitter-detail-value">
                        ${showWarning ? '<span class="twitter-country-warning" onclick="toggleCountryWarning(' + person.id + ')">⚠️</span>' : '<span class="twitter-country-warning disabled" onclick="toggleCountryWarning(' + person.id + ')">⚠️</span>'}
                        ${twitter.accountBasedIn}
                    </span>
                </div>
                
                <div class="twitter-detail-item">
                    <span class="twitter-detail-label">Connected via</span>
                    <span class="twitter-detail-value twitter-connection">
                        ${twitter.connectedVia}
                    </span>
                </div>
                
                ${twitter.usernameChanged ? `
                <div class="twitter-detail-item">
                    <span class="twitter-detail-label">Username changed</span>
                    <span class="twitter-detail-value">Yes</span>
                </div>
                ` : ''}
            </div>
        </div>
        
        <!-- نسخه جمع‌شونده برای نمایش فشرده -->
        <div class="twitter-info-compact">
            <div class="twitter-compact-header">
                <strong>@${twitter.username}</strong>
                ${twitter.verified ? '<span class="verified-badge">✓</span>' : ''}
                <button class="twitter-toggle-btn" onclick="toggleTwitterDetails(this)">نمایش جزئیات</button>
            </div>
            <div class="twitter-compact-stats" style="display: none;">
                <div>عضویت: ${formatDate(twitter.dateJoined)}</div>
                <div>موقعیت: ${twitter.accountBasedIn} ${showWarning ? '⚠️' : ''}</div>
                <div>نام کاربری تغییر کرده: ${twitter.usernameChanged ? '✅' : '❌'}</div>
                <div>اتصال از: ${twitter.connectedVia}</div>
            </div>
        </div>
    `;
}

// تغییر وضعیت هشدار کشور
function toggleCountryWarning(personId) {
    const person = peopleData.find(p => p.id === personId);
    if (person && person.twitter) {
        person.twitter.showCountryWarning = !person.twitter.showCountryWarning;
        renderPeople();
    }
}

// نمایش/مخفی کردن جزئیات توییتر
function toggleTwitterDetails(button) {
    const stats = button.closest('.twitter-info-compact').querySelector('.twitter-compact-stats');
    const isVisible = stats.style.display !== 'none';
    
    if (isVisible) {
        stats.style.display = 'none';
        button.textContent = 'نمایش جزئیات';
    } else {
        stats.style.display = 'grid';
        button.textContent = 'پنهان کردن جزئیات';
    }
}

// نمایش شرکت‌ها
function renderCompanies() {
    const grid = document.getElementById('companiesGrid');
    if (!grid) return;
    
    grid.innerHTML = companiesData.map(company => {
        const companyPeople = peopleData.filter(p => p.companyId === company.id);
        
        return `
            <div class="company-card" onclick="viewCompany(${company.id})">
                <img src="${company.logo}" alt="${company.name}" class="company-logo" onerror="this.style.display='none'">
                <h3>${company.name}</h3>
                <p>${companyPeople.length} نفر</p>
            </div>
        `;
    }).join('');
}

// نمایش اخبار
function renderNews() {
    const grid = document.getElementById('newsGrid');
    if (!grid) return;
    
    grid.innerHTML = newsData.map(item => `
        <div class="news-card">
            <h3>${item.title}</h3>
            <p>${item.excerpt}</p>
            <small>${formatDate(item.date)}</small>
        </div>
    `).join('');
}

// فیلتر بر اساس دسته‌بندی
function filterByCategory(categoryId) {
    const filtered = peopleData.filter(person => person.categoryId === categoryId);
    renderPeople(filtered);
    
    // اسکرول به بخش افراد
    document.getElementById('people').scrollIntoView({ behavior: 'smooth' });
}

// مرتب‌سازی
function sortPeople() {
    const sortBy = document.getElementById('sortBy').value;
    let sorted = [...peopleData];
    
    switch(sortBy) {
        case 'name':
            sorted.sort((a, b) => a.firstName.localeCompare(b.firstName));
            break;
        case 'date':
            sorted.sort((a, b) => new Date(b.whiteSim.activationDate) - new Date(a.whiteSim.activationDate));
            break;
        case 'company':
            sorted.sort((a, b) => {
                const companyA = companiesData.find(c => c.id === a.companyId)?.name || '';
                const companyB = companiesData.find(c => c.id === b.companyId)?.name || '';
                return companyA.localeCompare(companyB);
            });
            break;
    }
    
    renderPeople(sorted);
}

// پر کردن فیلترها
function populateFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const companyFilter = document.getElementById('companyFilter');
    
    categoriesData.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categoryFilter.appendChild(option);
    });
    
    companiesData.forEach(company => {
        const option = document.createElement('option');
        option.value = company.id;
        option.textContent = company.name;
        companyFilter.appendChild(option);
    });
}

// جستجوی پیشرفته
function searchPeople() {
    const searchTerm = document.getElementById('globalSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const companyFilter = document.getElementById('companyFilter').value;
    const verifiedFilter = document.getElementById('verifiedFilter').value;
    
    let filtered = peopleData.filter(person => {
        const matchesSearch = 
            person.firstName.toLowerCase().includes(searchTerm) ||
            person.lastName.toLowerCase().includes(searchTerm) ||
            person.firstNameEn.toLowerCase().includes(searchTerm) ||
            person.lastNameEn.toLowerCase().includes(searchTerm) ||
            person.position.toLowerCase().includes(searchTerm) ||
            person.twitter?.username.toLowerCase().includes(searchTerm);
        
        const matchesCategory = !categoryFilter || person.categoryId == categoryFilter;
        const matchesCompany = !companyFilter || person.companyId == companyFilter;
        const matchesVerified = !verifiedFilter || 
            (verifiedFilter === 'verified' && person.twitter?.verified) ||
            (verifiedFilter === 'unverified' && !person.twitter?.verified);
        
        return matchesSearch && matchesCategory && matchesCompany && matchesVerified;
    });
    
    renderPeople(filtered);
}

// پاک کردن فیلترها
function clearFilters() {
    document.getElementById('globalSearch').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('companyFilter').value = '';
    document.getElementById('verifiedFilter').value = '';
    document.getElementById('sortBy').value = 'name';
    
    renderPeople();
}

// مدیریت مدال
function openReportForm() {
    document.getElementById('reportModal').style.display = 'block';
}

function openSuggestionForm() {
    alert('فرم پیشنهادات به زودی اضافه خواهد شد');
}

function closeModal() {
    document.getElementById('reportModal').style.display = 'none';
}

// مدیریت منوی موبایل
function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuBtn.classList.toggle('active');
        });
        
        // بستن منو با کلیک روی لینک‌ها
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuBtn.classList.remove('active');
            });
        });
    }
}

// فرم ثبت گزارش
document.getElementById('reportForm').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('گزارش شما با موفقیت ثبت شد. با تشکر از مشارکت شما!');
    closeModal();
    this.reset();
});

// بستن مدال با کلیک خارج
window.addEventListener('click', function(e) {
    const modal = document.getElementById('reportModal');
    if (e.target === modal) {
        closeModal();
    }
});

// مشاهده صفحه شرکت
function viewCompany(companyId) {
    // می‌توانید صفحه جداگانه برای شرکت ایجاد کنید
    const company = companiesData.find(c => c.id === companyId);
    if (company) {
        alert(`صفحه شرکت ${company.name} به زودی اضافه خواهد شد`);
    }
}

// فرمت تاریخ
function formatDate(dateString) {
    if (!dateString) return 'نامشخص';
    
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('fa-IR', options);
}

// فرمت تاریخ برای توییتر (به سبک توییتر)
function formatTwitterDate(dateString) {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${month} ${year}`;
}

// بارگذاری اولیه
document.addEventListener('DOMContentLoaded', loadData);

// رویدادهای جستجو و فیلتر
document.getElementById('globalSearch').addEventListener('input', searchPeople);
document.getElementById('categoryFilter').addEventListener('change', searchPeople);
document.getElementById('companyFilter').addEventListener('change', searchPeople);
document.getElementById('verifiedFilter').addEventListener('change', searchPeople);

// بستن منو با اسکرول در موبایل
window.addEventListener('scroll', () => {
    const navMenu = document.querySelector('.nav-menu');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    
    if (navMenu && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        menuBtn.classList.remove('active');
    }
});