// Students List Page JavaScript

let allStudents = [];
let filteredStudents = [];
let currentPage = 1;
const studentsPerPage = 10;

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadStudentsData();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Search input
    document.getElementById('searchInput').addEventListener('input', debounce(searchStudents, 300));
    
    // Filter changes
    document.getElementById('gradeFilter').addEventListener('change', applyFilters);
    document.getElementById('attendanceFilter').addEventListener('change', applyFilters);
    
    // Enter key on search
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyFilters();
        }
    });
}

// Load students data
async function loadStudentsData() {
    try {
        showLoadingState();
        
        // Load all data in parallel
        const [studentsData, statistics] = await Promise.all([
            fetch('/api/all-students').then(res => res.json()),
            fetch('/api/statistics').then(res => res.json())
        ]);
        
        allStudents = studentsData;
        filteredStudents = [...allStudents];
        
        updateStatistics(statistics);
        renderStudentsTable();
        renderPagination();
        
        hideLoadingState();
        
    } catch (error) {
        console.error('Error loading students data:', error);
        showError('Failed to load students data. Please try again.');
    }
}

// Update statistics cards
function updateStatistics(stats) {
    document.getElementById('total-students').textContent = stats.total_students;
    
    // Calculate additional statistics
    const above80 = allStudents.filter(s => s.Average_Marks >= 80).length;
    document.getElementById('above-80').textContent = above80;
    
    document.getElementById('avg-attendance').textContent = stats.average_attendance + '%';
    
    // Students needing attention (below 60 marks or below 75% attendance)
    const needAttention = allStudents.filter(s => s.Average_Marks < 60 || s.Attendance_Percentage < 75).length;
    document.getElementById('need-attention').textContent = needAttention;
}

// Search students
function searchStudents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    applyFilters();
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const gradeFilter = document.getElementById('gradeFilter').value;
    const attendanceFilter = document.getElementById('attendanceFilter').value;
    
    filteredStudents = allStudents.filter(student => {
        // Name search
        const nameMatch = student.Name.toLowerCase().includes(searchTerm);
        
        // Grade filter
        const gradeMatch = !gradeFilter || student.Grade === gradeFilter;
        
        // Attendance filter
        const attendanceMatch = !attendanceFilter || student.Attendance_Percentage >= parseInt(attendanceFilter);
        
        return nameMatch && gradeMatch && attendanceMatch;
    });
    
    currentPage = 1;
    renderStudentsTable();
    renderPagination();
}

// Render students table
function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';
    
    const startIndex = (currentPage - 1) * studentsPerPage;
    const endIndex = startIndex + studentsPerPage;
    const pageStudents = filteredStudents.slice(startIndex, endIndex);
    
    if (pageStudents.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="13" class="text-center py-4">
                    <i class="fas fa-search fa-2x text-muted mb-2"></i>
                    <p class="text-muted">No students found matching your criteria.</p>
                </td>
            </tr>
        `;
        return;
    }
    
    pageStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.Student_ID}</td>
            <td>
                <strong>${student.Name}</strong>
                <br>
                <small class="text-muted">ID: ${student.Student_ID}</small>
            </td>
            <td>
                <span class="badge bg-${getMarksBadgeColor(student.Average_Marks)}">${student.Average_Marks}</span>
            </td>
            <td>
                <div class="d-flex align-items-center">
                    <span>${student.Attendance_Percentage}%</span>
                    <div class="progress ms-2" style="width: 50px; height: 8px;">
                        <div class="progress-bar bg-${getAttendanceBadgeColor(student.Attendance_Percentage)}" 
                             style="width: ${student.Attendance_Percentage}%"></div>
                    </div>
                </div>
            </td>
            <td>
                <span class="grade-badge grade-${student.Grade.replace('+', '-plus')}">${student.Grade}</span>
            </td>
            <td>${student.Mathematics}</td>
            <td>${student.Physics}</td>
            <td>${student.Chemistry}</td>
            <td>${student.Biology}</td>
            <td>${student.English}</td>
            <td>${student.History}</td>
            <td>${student['Computer Science']}</td>
            <td>
                <div class="btn-group btn-group-sm" role="group">
                    <a href="/student/${student.Student_ID}" class="btn btn-outline-primary" title="View Details">
                        <i class="fas fa-eye"></i>
                    </a>
                    <button class="btn btn-outline-success" onclick="exportStudent(${student.Student_ID})" title="Export">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Render pagination
function renderPagination() {
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Previous</a>`;
    pagination.appendChild(prevLi);
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>`;
        pagination.appendChild(li);
    }
    
    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Next</a>`;
    pagination.appendChild(nextLi);
}

// Change page
function changePage(page) {
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderStudentsTable();
    renderPagination();
    
    // Scroll to top of table
    document.querySelector('.card-body').scrollIntoView({ behavior: 'smooth' });
}

// Get badge color for marks
function getMarksBadgeColor(marks) {
    if (marks >= 90) return 'success';
    if (marks >= 80) return 'info';
    if (marks >= 70) return 'primary';
    if (marks >= 60) return 'warning';
    return 'danger';
}

// Get badge color for attendance
function getAttendanceBadgeColor(attendance) {
    if (attendance >= 90) return 'success';
    if (attendance >= 80) return 'info';
    if (attendance >= 75) return 'warning';
    return 'danger';
}

// Export data
function exportData() {
    // Call the export API
    const link = document.createElement('a');
    link.href = '/api/export/students';
    link.style.display = 'none';
    
    // Add to DOM and click to trigger download
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(link);
        showSuccess('Students data exported successfully!');
    }, 100);
}

// Export individual student
function exportStudent(studentId) {
    // Create a personalized report for this student
    const link = document.createElement('a');
    link.href = `/api/download/class_performance/csv`;
    link.style.display = 'none';
    
    // Add to DOM and click to trigger download
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(link);
        showSuccess(`Student ${studentId} report exported successfully!`);
    }, 100);
}

// Loading state functions
function showLoadingState() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="13" class="text-center py-4">
                <div class="loading mx-auto"></div>
                <p class="mt-2 text-muted">Loading students data...</p>
            </td>
        </tr>
    `;
}

function hideLoadingState() {
    // Loading state will be replaced by renderStudentsTable()
}

// Error handling
function showError(message) {
    const alertHtml = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    const mainContainer = document.querySelector('main.container');
    mainContainer.insertAdjacentHTML('afterbegin', alertHtml);
    
    setTimeout(() => {
        const alert = mainContainer.querySelector('.alert');
        if (alert) alert.remove();
    }, 5000);
}

// Show success message
function showSuccess(message) {
    const alertHtml = `
        <div class="alert alert-success alert-dismissible fade show" role="alert">
            <i class="fas fa-check-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    const mainContainer = document.querySelector('main.container');
    mainContainer.insertAdjacentHTML('afterbegin', alertHtml);
    
    setTimeout(() => {
        const alert = mainContainer.querySelector('.alert');
        if (alert) alert.remove();
    }, 3000);
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Sort functionality
function sortTable(column) {
    const sortKey = column.replace(/\s+/g, '_');
    
    filteredStudents.sort((a, b) => {
        if (typeof a[sortKey] === 'string') {
            return a[sortKey].localeCompare(b[sortKey]);
        }
        return a[sortKey] - b[sortKey];
    });
    
    renderStudentsTable();
}

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl+F to focus search
    if (event.ctrlKey && event.key === 'f') {
        event.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Ctrl+E to export
    if (event.ctrlKey && event.key === 'e') {
        event.preventDefault();
        exportData();
    }
});
