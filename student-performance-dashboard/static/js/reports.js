// Reports Page JavaScript

let trendsChart = null;
let subjectRadarChart = null;
let reportHistory = [];

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadReportsData();
    setupEventListeners();
    initializeDatePicker();
});

// Setup event listeners
function setupEventListeners() {
    // Report generation
    document.getElementById('reportType').addEventListener('change', updateReportOptions);
    document.getElementById('format').addEventListener('change', updateReportOptions);
    
    // Tab changes
    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
        tab.addEventListener('shown.bs.tab', function(e) {
            loadTabData(e.target.getAttribute('data-bs-target'));
        });
    });
}

// Initialize date picker
function initializeDatePicker() {
    $('.datepicker').datepicker({
        format: 'mm/dd/yyyy',
        autoclose: true,
        todayHighlight: true
    });
}

// Load reports data
async function loadReportsData() {
    try {
        showLoadingState();
        
        // Load all data in parallel
        const [statistics, studentsData, subjectData, gradeData] = await Promise.all([
            fetch('/api/statistics').then(res => res.json()),
            fetch('/api/all-students').then(res => res.json()),
            fetch('/api/subject-marks').then(res => res.json()),
            fetch('/api/grade-distribution').then(res => res.json())
        ]);
        
        updateQuickStats(statistics, studentsData);
        createTrendsChart(studentsData);
        createSubjectRadarChart(subjectData);
        loadSummaryTable(statistics);
        loadSubjectsTable(subjectData, studentsData);
        loadGradesTable(gradeData, studentsData);
        loadAttendanceTable(studentsData);
        loadRecentReports();
        
        hideLoadingState();
        
    } catch (error) {
        console.error('Error loading reports data:', error);
        showError('Failed to load reports data. Please try again.');
    }
}

// Update quick stats
function updateQuickStats(stats, students) {
    document.getElementById('classAvg').textContent = stats.average_marks;
    
    // Calculate pass rate (students with 60+ marks)
    const passCount = students.filter(s => s.Average_Marks >= 60).length;
    const passRate = ((passCount / students.length) * 100).toFixed(1);
    document.getElementById('passRate').textContent = passRate + '%';
    
    document.getElementById('attendanceRate').textContent = stats.average_attendance + '%';
    
    // Calculate at-risk students (below 50 marks or below 70% attendance)
    const atRiskCount = students.filter(s => s.Average_Marks < 50 || s.Attendance_Percentage < 70).length;
    document.getElementById('atRisk').textContent = atRiskCount;
}

// Create trends chart
function createTrendsChart(students) {
    const ctx = document.getElementById('trendsChart').getContext('2d');
    
    if (trendsChart) {
        trendsChart.destroy();
    }
    
    // Simulate performance trends over time (last 6 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const avgMarks = months.map(() => 65 + Math.random() * 15);
    const attendance = months.map(() => 75 + Math.random() * 15);
    
    trendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Average Marks',
                data: avgMarks,
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                tension: 0.1,
                yAxisID: 'y'
            }, {
                label: 'Attendance %',
                data: attendance,
                borderColor: 'rgb(139, 92, 246)',
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                tension: 0.1,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Marks'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Attendance %'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

// Create subject radar chart
function createSubjectRadarChart(subjectData) {
    const ctx = document.getElementById('subjectRadarChart').getContext('2d');
    
    if (subjectRadarChart) {
        subjectRadarChart.destroy();
    }
    
    const subjects = Object.keys(subjectData);
    const averages = Object.values(subjectData);
    
    subjectRadarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: subjects.map(s => s.substring(0, 3)),
            datasets: [{
                label: 'Class Average',
                data: averages,
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(99, 102, 241, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(99, 102, 241, 1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20
                    }
                }
            }
        }
    });
}

// Load summary table
function loadSummaryTable(stats) {
    const tbody = document.querySelector('#summaryTable tbody');
    tbody.innerHTML = '';
    
    const metrics = [
        { name: 'Total Students', value: stats.total_students, target: '50+', status: 'success' },
        { name: 'Average Marks', value: stats.average_marks, target: '75+', status: stats.average_marks >= 75 ? 'success' : 'warning' },
        { name: 'Average Attendance', value: stats.average_attendance + '%', target: '85%+', status: stats.average_attendance >= 85 ? 'success' : 'warning' },
        { name: 'Highest Score', value: stats.highest_marks, target: '90+', status: stats.highest_marks >= 90 ? 'success' : 'info' },
        { name: 'Pass Rate', value: '85%', target: '80%+', status: 'success' },
        { name: 'Class Performance', value: 'Good', target: 'Excellent', status: 'warning' }
    ];
    
    metrics.forEach(metric => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${metric.name}</strong></td>
            <td>${metric.value}</td>
            <td>${metric.target}</td>
            <td>
                <span class="badge bg-${metric.status}">
                    ${metric.status === 'success' ? '✓ On Track' : metric.status === 'warning' ? '⚠ Needs Attention' : 'ℹ Info'}
                </span>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load subjects table
function loadSubjectsTable(subjectData, students) {
    const tbody = document.querySelector('#subjectsTable tbody');
    tbody.innerHTML = '';
    
    const subjects = Object.keys(subjectData);
    
    subjects.forEach(subject => {
        const subjectMarks = students.map(s => s[subject]);
        const average = subjectData[subject];
        const highest = Math.max(...subjectMarks);
        const lowest = Math.min(...subjectMarks);
        const passCount = subjectMarks.filter(m => m >= 60).length;
        const passRate = ((passCount / students.length) * 100).toFixed(1);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${subject}</strong></td>
            <td>${average.toFixed(1)}</td>
            <td>${highest}</td>
            <td>${lowest}</td>
            <td>
                <div class="d-flex align-items-center">
                    <span>${passRate}%</span>
                    <div class="progress ms-2" style="width: 60px; height: 8px;">
                        <div class="progress-bar bg-${passRate >= 80 ? 'success' : passRate >= 60 ? 'warning' : 'danger'}" 
                             style="width: ${passRate}%"></div>
                    </div>
                </div>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewSubjectDetails('${subject}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load grades table
function loadGradesTable(gradeData, students) {
    const tbody = document.querySelector('#gradesTable tbody');
    tbody.innerHTML = '';
    
    const grades = ['A+', 'A', 'B', 'C', 'D', 'F'];
    const totalStudents = students.length;
    
    grades.forEach(grade => {
        const count = gradeData[grade] || 0;
        const percentage = ((count / totalStudents) * 100).toFixed(1);
        
        // Get students with this grade
        const studentsWithGrade = students.filter(s => s.Grade === grade).slice(0, 3);
        const studentNames = studentsWithGrade.map(s => s.Name).join(', ');
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <span class="grade-badge grade-${grade.replace('+', '-plus')}">${grade}</span>
            </td>
            <td>${count}</td>
            <td>${percentage}%</td>
            <td>
                <small class="text-muted">${studentNames}${count > 3 ? '...' : ''}</small>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load attendance table
function loadAttendanceTable(students) {
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = '';
    
    const ranges = [
        { name: '90-100%', min: 90, max: 100 },
        { name: '80-89%', min: 80, max: 89 },
        { name: '70-79%', min: 70, max: 79 },
        { name: '60-69%', min: 60, max: 69 },
        { name: 'Below 60%', min: 0, max: 59 }
    ];
    
    ranges.forEach(range => {
        const count = students.filter(s => s.Attendance_Percentage >= range.min && s.Attendance_Percentage <= range.max).length;
        const percentage = ((count / students.length) * 100).toFixed(1);
        
        // Calculate average marks for this attendance range
        const studentsInRange = students.filter(s => s.Attendance_Percentage >= range.min && s.Attendance_Percentage <= range.max);
        const avgMarks = studentsInRange.length > 0 
            ? (studentsInRange.reduce((sum, s) => sum + s.Average_Marks, 0) / studentsInRange.length).toFixed(1)
            : 'N/A';
        
        const impact = range.min >= 80 ? 'Positive' : range.min >= 70 ? 'Neutral' : 'Negative';
        const impactColor = impact === 'Positive' ? 'success' : impact === 'Neutral' ? 'warning' : 'danger';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${range.name}</strong></td>
            <td>${count}</td>
            <td>${percentage}%</td>
            <td>
                <span class="badge bg-${impactColor}">${impact} (${avgMarks})</span>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load recent reports
function loadRecentReports() {
    const tbody = document.getElementById('recentReports');
    tbody.innerHTML = '';
    
    // Simulate recent reports (in real app, this would come from backend)
    const recentReports = [
        { name: 'Class Performance Report', type: 'Performance', date: '2024-01-15 10:30 AM', format: 'PDF', size: '2.3 MB' },
        { name: 'Subject Analysis - Mathematics', type: 'Subject', date: '2024-01-14 02:15 PM', format: 'Excel', size: '1.8 MB' },
        { name: 'Attendance Report Q1', type: 'Attendance', date: '2024-01-13 09:00 AM', format: 'CSV', size: '0.5 MB' },
        { name: 'Grade Distribution Analysis', type: 'Grades', date: '2024-01-12 04:45 PM', format: 'PDF', size: '1.2 MB' }
    ];
    
    recentReports.forEach(report => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${report.name}</strong></td>
            <td><span class="badge bg-info">${report.type}</span></td>
            <td>${report.date}</td>
            <td><span class="badge bg-secondary">${report.format}</span></td>
            <td>${report.size}</td>
            <td>
                <div class="btn-group btn-group-sm" role="group">
                    <button class="btn btn-outline-primary" onclick="downloadReport('${report.name}')" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteReport('${report.name}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Generate report
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const format = document.getElementById('format').value;
    const dateRange = document.getElementById('dateRange').value;
    
    // Show loading state
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Generating...';
    btn.disabled = true;
    
    // Call the download API
    downloadReportFromAPI(reportType, format, () => {
        // Reset button
        btn.innerHTML = originalText;
        btn.disabled = false;
        
        // Show success message
        showSuccess(`Report "${reportType.replace('_', ' ').toUpperCase()}" generated and downloaded successfully!`);
        
        // Add to recent reports
        addRecentReport(reportType, format);
    });
}

// Update report options based on selection
function updateReportOptions() {
    const reportType = document.getElementById('reportType').value;
    const format = document.getElementById('format').value;
    
    // Update UI based on selections
    console.log('Report type:', reportType, 'Format:', format);
}

// Load tab data
function loadTabData(target) {
    // Load specific data for the active tab
    console.log('Loading data for tab:', target);
}

// View subject details
function viewSubjectDetails(subject) {
    // This would navigate to a detailed subject view
    console.log('Viewing details for:', subject);
    showInfo(`Detailed analysis for ${subject} would be shown here.`);
}

// Download report from API
function downloadReportFromAPI(reportType, format, callback) {
    const url = `/api/download/${reportType}/${format}`;
    
    // Create a temporary link element for download
    const link = document.createElement('a');
    link.href = url;
    link.style.display = 'none';
    
    // Add to DOM and click to trigger download
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(link);
        if (callback) callback();
    }, 100);
}

// Download report
function downloadReport(reportName) {
    // This function is now handled by downloadReportFromAPI
    console.log('Downloading:', reportName);
}

// Download report (updated version)
function downloadReportFromName(reportName, format = 'csv') {
    // Map report names to API report types
    const reportTypeMap = {
        'CLASS PERFORMANCE REPORT': 'class_performance',
        'SUBJECT ANALYSIS - MATHEMATICS': 'subject_analysis',
        'ATTENDANCE REPORT Q1': 'attendance_report',
        'GRADE DISTRIBUTION ANALYSIS': 'grade_distribution'
    };
    
    const reportType = reportTypeMap[reportName.toUpperCase()] || 'class_performance';
    downloadReportFromAPI(reportType, format);
}

// Delete report
function deleteReport(reportName) {
    if (confirm(`Are you sure you want to delete "${reportName}"?`)) {
        showSuccess(`${reportName} deleted successfully!`);
        // In real app, this would make API call to delete
        loadRecentReports(); // Refresh the list
    }
}

// Add recent report
function addRecentReport(type, format) {
    const reportName = `${type.replace('_', ' ').toUpperCase()} Report`;
    const now = new Date();
    const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newReport = {
        name: reportName,
        type: type.charAt(0).toUpperCase() + type.slice(1),
        date: dateStr,
        format: format.toUpperCase(),
        size: (Math.random() * 3 + 0.5).toFixed(1) + ' MB'
    };
    
    // Add to beginning of array
    reportHistory.unshift(newReport);
    
    // Refresh the table
    loadRecentReports();
}

// Refresh analysis
function refreshAnalysis() {
    loadReportsData();
    showSuccess('Analysis refreshed successfully!');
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

// Show info message
function showInfo(message) {
    const alertHtml = `
        <div class="alert alert-info alert-dismissible fade show" role="alert">
            <i class="fas fa-info-circle me-2"></i>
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

// Loading state functions
function showLoadingState() {
    // Add loading indicators to charts
    const charts = document.querySelectorAll('canvas');
    charts.forEach(chart => {
        chart.style.opacity = '0.5';
    });
}

function hideLoadingState() {
    // Restore chart opacity
    const charts = document.querySelectorAll('canvas');
    charts.forEach(chart => {
        chart.style.opacity = '1';
    });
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

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl+G to generate report
    if (event.ctrlKey && event.key === 'g') {
        event.preventDefault();
        generateReport();
    }
    
    // Ctrl+R to refresh
    if (event.ctrlKey && event.key === 'r') {
        event.preventDefault();
        refreshAnalysis();
    }
});
