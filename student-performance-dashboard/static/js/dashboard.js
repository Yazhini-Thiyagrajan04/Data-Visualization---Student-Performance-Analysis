// Student Performance Dashboard JavaScript

// Global variables to store chart instances
let subjectMarksChart, gradeDistributionChart, attendanceMarksChart;

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
});

// Load all dashboard data
async function loadDashboardData() {
    try {
        // Show loading state
        showLoadingState();
        
        // Load all data in parallel
        const [statistics, subjectMarks, gradeDistribution, attendanceMarks, toppers] = await Promise.all([
            fetch('/api/statistics').then(res => res.json()),
            fetch('/api/subject-marks').then(res => res.json()),
            fetch('/api/grade-distribution').then(res => res.json()),
            fetch('/api/attendance-marks').then(res => res.json()),
            fetch('/api/toppers').then(res => res.json())
        ]);
        
        // Update UI with loaded data
        updateStatistics(statistics);
        createSubjectMarksChart(subjectMarks);
        createGradeDistributionChart(gradeDistribution);
        createAttendanceMarksChart(attendanceMarks);
        updateToppersTable(toppers);
        
        // Hide loading state
        hideLoadingState();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data. Please try again.');
    }
}

// Update statistics cards
function updateStatistics(stats) {
    document.getElementById('total-students').textContent = stats.total_students;
    document.getElementById('avg-attendance').textContent = stats.average_attendance + '%';
    document.getElementById('avg-marks').textContent = stats.average_marks;
    document.getElementById('highest-score').textContent = stats.highest_marks;
}

// Create subject-wise marks bar chart
function createSubjectMarksChart(data) {
    const ctx = document.getElementById('subjectMarksChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (subjectMarksChart) {
        subjectMarksChart.destroy();
    }
    
    const subjects = Object.keys(data);
    const marks = Object.values(data);
    
    subjectMarksChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
            datasets: [{
                label: 'Average Marks',
                data: marks,
                backgroundColor: [
                    'rgba(99, 102, 241, 0.7)',
                    'rgba(139, 92, 246, 0.7)',
                    'rgba(167, 139, 250, 0.7)',
                    'rgba(96, 165, 250, 0.7)',
                    'rgba(147, 51, 234, 0.7)',
                    'rgba(79, 70, 229, 0.7)',
                    'rgba(243, 232, 255, 0.7)'
                ],
                borderColor: [
                    'rgba(99, 102, 241, 1)',
                    'rgba(139, 92, 246, 1)',
                    'rgba(167, 139, 250, 1)',
                    'rgba(96, 165, 250, 1)',
                    'rgba(147, 51, 234, 1)',
                    'rgba(79, 70, 229, 1)',
                    'rgba(243, 232, 255, 1)'
                ],
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Average: ' + context.parsed.y + ' marks';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20
                    },
                    title: {
                        display: true,
                        text: 'Average Marks'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Subjects'
                    }
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Create grade distribution pie chart
function createGradeDistributionChart(data) {
    const ctx = document.getElementById('gradeDistributionChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (gradeDistributionChart) {
        gradeDistributionChart.destroy();
    }
    
    const grades = Object.keys(data);
    const counts = Object.values(data);
    
    gradeDistributionChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: grades,
            datasets: [{
                data: counts,
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',  // A - Indigo
                    'rgba(139, 92, 246, 0.8)',  // A+ - Violet
                    'rgba(167, 139, 250, 0.8)',  // B - Light Violet
                    'rgba(96, 165, 250, 0.8)',   // C - Blue
                    'rgba(245, 158, 11, 0.8)',   // D - Amber
                    'rgba(239, 68, 68, 0.8)'     // F - Red (kept red for failing)
                ],
                borderColor: [
                    'rgba(99, 102, 241, 1)',
                    'rgba(139, 92, 246, 1)',
                    'rgba(167, 139, 250, 1)',
                    'rgba(96, 165, 250, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return label + ': ' + value + ' students (' + percentage + '%)';
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Create attendance vs marks scatter plot
function createAttendanceMarksChart(data) {
    const ctx = document.getElementById('attendanceMarksChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (attendanceMarksChart) {
        attendanceMarksChart.destroy();
    }
    
    // Prepare data for scatter plot
    const datasets = {};
    const colors = {
        'A+': 'rgba(139, 92, 246, 0.8)',
        'A': 'rgba(99, 102, 241, 0.8)',
        'B': 'rgba(167, 139, 250, 0.8)',
        'C': 'rgba(96, 165, 250, 0.8)',
        'D': 'rgba(245, 158, 11, 0.8)',
        'F': 'rgba(239, 68, 68, 0.8)'
    };
    
    // Group data by grade
    data.forEach(point => {
        if (!datasets[point.grade]) {
            datasets[point.grade] = {
                label: `Grade ${point.grade}`,
                data: [],
                backgroundColor: colors[point.grade] || 'rgba(108, 117, 125, 0.8)',
                borderColor: colors[point.grade] ? colors[point.grade].replace('0.8', '1') : 'rgba(108, 117, 125, 1)',
                borderWidth: 1,
                pointRadius: 6,
                pointHoverRadius: 8
            };
        }
        datasets[point.grade].data.push({
            x: point.x,
            y: point.y,
            name: point.name
        });
    });
    
    attendanceMarksChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: Object.values(datasets)
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            return `${point.name}: ${point.y}% marks, ${point.x}% attendance`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    min: 50,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Attendance Percentage'
                    },
                    ticks: {
                        stepSize: 10
                    }
                },
                y: {
                    min: 30,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Average Marks'
                    },
                    ticks: {
                        stepSize: 10
                    }
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Update toppers table
function updateToppersTable(toppers) {
    const tbody = document.querySelector('#toppersTable tbody');
    tbody.innerHTML = '';
    
    toppers.forEach((student, index) => {
        const row = document.createElement('tr');
        const rank = index + 1;
        
        row.innerHTML = `
            <td>
                <span class="rank-badge rank-${rank <= 3 ? rank : 'other'}">${rank}</span>
            </td>
            <td><strong>${student.name}</strong></td>
            <td>${student.average}</td>
            <td>${student.attendance}%</td>
            <td><span class="grade-badge grade-${student.grade.replace('+', '-plus')}">${student.grade}</span></td>
            <td>${student.Mathematics}</td>
            <td>${student.Physics}</td>
            <td>${student.Chemistry}</td>
            <td>${student.Biology}</td>
            <td>${student.English}</td>
            <td>${student.History}</td>
            <td>${student['Computer Science']}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// Loading state functions
function showLoadingState() {
    // Add loading indicators to statistics cards
    const statElements = ['total-students', 'avg-attendance', 'avg-marks', 'highest-score'];
    statElements.forEach(id => {
        const element = document.getElementById(id);
        element.innerHTML = '<div class="loading"></div>';
    });
    
    // Add loading indicators to charts
    const chartContainers = document.querySelectorAll('.card-body canvas');
    chartContainers.forEach(container => {
        container.style.opacity = '0.5';
    });
}

function hideLoadingState() {
    // Remove loading indicators
    const loadingElements = document.querySelectorAll('.loading');
    loadingElements.forEach(element => {
        element.remove();
    });
    
    // Restore chart opacity
    const chartContainers = document.querySelectorAll('.card-body canvas');
    chartContainers.forEach(container => {
        container.style.opacity = '1';
    });
}

// Error handling
function showError(message) {
    // Create error alert
    const alertHtml = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    // Insert at the top of the main container
    const mainContainer = document.querySelector('main.container');
    mainContainer.insertAdjacentHTML('afterbegin', alertHtml);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        const alert = mainContainer.querySelector('.alert');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}

// Utility function to refresh data
function refreshDashboard() {
    loadDashboardData();
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl+R or F5 to refresh data
    if ((event.ctrlKey && event.key === 'r') || event.key === 'F5') {
        event.preventDefault();
        refreshDashboard();
    }
});

// Auto-refresh every 5 minutes (optional)
setInterval(refreshDashboard, 300000);
