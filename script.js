// PART A: Course Registration Module
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const courseForm = document.getElementById('courseForm');
    const coursesBody = document.getElementById('coursesBody');
    const refreshBtn = document.getElementById('refreshBtn');
    const apiButtons = document.querySelectorAll('.api-btn');
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const dataDisplay = document.getElementById('dataDisplay');
    
    // Load registered courses from localStorage
    loadRegisteredCourses();
    
    // Form submission handler
    courseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const studentName = document.getElementById('studentName').value.trim();
        const matricNumber = document.getElementById('matricNumber').value.trim();
        const courseCode = document.getElementById('courseCode').value.trim();
        const courseTitle = document.getElementById('courseTitle').value.trim();
        
        // Reset errors
        clearErrors();
        
        // Validate inputs
        let isValid = true;
        
        if (!studentName) {
            showError('nameError', 'Student name is required');
            isValid = false;
        }
        
        if (!matricNumber) {
            showError('matricError', 'Matric number is required');
            isValid = false;
        } else if (!validateMatric(matricNumber)) {
            showError('matricError', 'Matric must follow format: LCU/UG/34013');
            isValid = false;
        }
        
        if (!courseCode) {
            showError('codeError', 'Course code is required');
            isValid = false;
        }
        
        if (!courseTitle) {
            showError('titleError', 'Course title is required');
            isValid = false;
        }
        
        if (isValid) {
            // Save course to localStorage
            saveCourse({
                studentName,
                matricNumber,
                courseCode,
                courseTitle
            });
            
            // Reload table
            loadRegisteredCourses();
            
            // Clear form
            courseForm.reset();
            
            // Show success message
            alert('Course registered successfully!');
        }
    });
    
    // PART B: API Integration
    let currentAPI = 'countries';
    
    // API selection
    apiButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active button
            apiButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Update current API
            currentAPI = this.dataset.api;
            
            // Load data for selected API
            loadAPIData();
        });
    });
    
    // Refresh button handler
    refreshBtn.addEventListener('click', loadAPIData);
    
    // Initial API data load
    loadAPIData();
    
    // Functions
    function validateMatric(matric) {
        // Format: LCU/CS/2023/001
        const regex = /^[A-Z]{3}\/[A-Z]{2}\/\d{4}\/\d{3}$/;
        return regex.test(matric);
    }
    
    function showError(elementId, message) {
        document.getElementById(elementId).textContent = message;
    }
    
    function clearErrors() {
        const errorElements = document.querySelectorAll('.error');
        errorElements.forEach(el => el.textContent = '');
    }
    
    function saveCourse(course) {
        let courses = JSON.parse(localStorage.getItem('registeredCourses') || '[]');
        courses.push(course);
        localStorage.setItem('registeredCourses', JSON.stringify(courses));
    }
    
    function loadRegisteredCourses() {
        const courses = JSON.parse(localStorage.getItem('registeredCourses') || '[]');
        coursesBody.innerHTML = '';
        
        if (courses.length === 0) {
            coursesBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 2rem;">
                        No courses registered yet
                    </td>
                </tr>
            `;
            return;
        }
        
        courses.forEach((course, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.studentName}</td>
                <td>${course.matricNumber}</td>
                <td>${course.courseCode}</td>
                <td>${course.courseTitle}</td>
                <td>
                    <button onclick="deleteCourse(${index})" class="delete-btn">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            `;
            coursesBody.appendChild(row);
        });
    }
    
    async function loadAPIData() {
        // Show loading state
        loadingEl.classList.remove('hidden');
        errorEl.classList.add('hidden');
        dataDisplay.innerHTML = '';
        
        try {
            let data;
            
            if (currentAPI === 'countries') {
                data = await fetchCountries();
            } else if (currentAPI === 'weather') {
                // For weather, we'll use a static example since we need coordinates
                // In a real app, you would get user's location or let them enter a city
                data = await fetchWeather();
            }
            
            // Hide loading state
            loadingEl.classList.add('hidden');
            
            // Display data
            displayData(data);
            
        } catch (error) {
            // Hide loading state
            loadingEl.classList.add('hidden');
            
            // Show error state
            errorEl.classList.remove('hidden');
            document.getElementById('errorMessage').textContent = 
                `Failed to load ${currentAPI} data: ${error.message}`;
            
            console.error('API Error:', error);
        }
    }
    
    async function fetchCountries() {
        try {
            const response = await fetch('https://restcountries.com/v3.1/all?fields=name,population,capital,area,flags');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            let countries = await response.json();
            
            // Sort by population (largest first) and take top 9
            countries.sort((a, b) => b.population - a.population);
            return countries.slice(0, 9);
            
        } catch (error) {
            // Fallback data in case API fails
            return getFallbackCountries();
        }
    }
    
    async function fetchWeather() {
        try {
            // Using OpenWeather API - note: you need an API key for real usage
            // For demo, we'll use static weather data
            const weatherData = [
                { city: "London", temp: 15, condition: "Cloudy", humidity: 78 },
                { city: "New York", temp: 22, condition: "Sunny", humidity: 65 },
                { city: "Tokyo", temp: 18, condition: "Rainy", humidity: 82 },
                { city: "Sydney", temp: 25, condition: "Clear", humidity: 60 },
                { city: "Dubai", temp: 35, condition: "Sunny", humidity: 45 },
                { city: "Paris", temp: 17, condition: "Partly Cloudy", humidity: 70 }
            ];
            
            return weatherData;
            
        } catch (error) {
            return getFallbackWeather();
        }
    }
    
    function displayData(data) {
        dataDisplay.innerHTML = '';
        
        if (currentAPI === 'countries') {
            data.forEach(country => {
                const card = document.createElement('div');
                card.className = 'data-card';
                
                const population = country.population 
                    ? country.population.toLocaleString() 
                    : 'N/A';
                const capital = country.capital ? country.capital[0] : 'N/A';
                const area = country.area 
                    ? `${country.area.toLocaleString()} km²` 
                    : 'N/A';
                
                card.innerHTML = `
                    <h3>${country.name.common}</h3>
                    <div class="data-field">
                        <span>Population:</span>
                        <strong>${population}</strong>
                    </div>
                    <div class="data-field">
                        <span>Capital:</span>
                        <strong>${capital}</strong>
                    </div>
                    <div class="data-field">
                        <span>Area:</span>
                        <strong>${area}</strong>
                    </div>
                `;
                
                dataDisplay.appendChild(card);
            });
        } else if (currentAPI === 'weather') {
            data.forEach(weather => {
                const card = document.createElement('div');
                card.className = 'data-card';
                
                card.innerHTML = `
                    <h3>${weather.city}</h3>
                    <div class="data-field">
                        <span>Temperature:</span>
                        <strong>${weather.temp}°C</strong>
                    </div>
                    <div class="data-field">
                        <span>Condition:</span>
                        <strong>${weather.condition}</strong>
                    </div>
                    <div class="data-field">
                        <span>Humidity:</span>
                        <strong>${weather.humidity}%</strong>
                    </div>
                `;
                
                dataDisplay.appendChild(card);
            });
        }
    }
    
    // Fallback data functions
    function getFallbackCountries() {
        return [
            { name: { common: "China" }, population: 1401760000, capital: ["Beijing"], area: 9596961 },
            { name: { common: "India" }, population: 1363170000, capital: ["New Delhi"], area: 3287263 },
            { name: { common: "USA" }, population: 332915000, capital: ["Washington D.C."], area: 9833520 },
            { name: { common: "Indonesia" }, population: 273523000, capital: ["Jakarta"], area: 1904569 },
            { name: { common: "Pakistan" }, population: 225199000, capital: ["Islamabad"], area: 881912 },
            { name: { common: "Brazil" }, population: 213993000, capital: ["Brasília"], area: 8515767 }
        ];
    }
    
    function getFallbackWeather() {
        return [
            { city: "London", temp: 15, condition: "Cloudy", humidity: 78 },
            { city: "New York", temp: 22, condition: "Sunny", humidity: 65 },
            { city: "Tokyo", temp: 18, condition: "Rainy", humidity: 82 }
        ];
    }
});

// Delete course function (must be global for onclick)
function deleteCourse(index) {
    if (confirm('Are you sure you want to delete this course?')) {
        let courses = JSON.parse(localStorage.getItem('registeredCourses') || '[]');
        courses.splice(index, 1);
        localStorage.setItem('registeredCourses', JSON.stringify(courses));
        
        // Reload the table
        document.querySelector('#coursesBody').innerHTML = '';
        document.dispatchEvent(new Event('DOMContentLoaded'));
    }
}
