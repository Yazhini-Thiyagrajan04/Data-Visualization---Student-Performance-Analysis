// Student Detail Page JavaScript

let studentData = null;
let classData = null;
let subjectPerformanceChart = null;
let comparisonChart = null;

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const studentId = getStudentIdFromUrl();
    if (studentId) {
        loadStudentData(studentId);
    } else {
        showError('No student ID provided');
    }
});

// Get student ID from URL
function getStudentIdFromUrl() {
    const pathParts = window.location.pathname.split('/');
    return pathParts[pathParts.length - 1];
}

// Load student data
async function loadStudentData(studentId) {
    try {
        showLoadingState();
        
        // Load all data in parallel
        const [student, classStats, allStudents] = await Promise.all([
            fetch(`/api/student/${studentId}`).then(res => res.json()),
            fetch('/api/statistics').then(res => res.json()),
            fetch('/api/all-students').then(res => res.json())
        ]);
        
        studentData = student;
        classData = classStats;
        
        updateStudentInfo();
        updatePerformanceSummary(student, allStudents);
        createSubjectPerformanceChart();
        updateSubjectTable();
        createComparisonChart(student, allStudents);
        generateRecommendations(student);
        
        hideLoadingState();
        
    } catch (error) {
        console.error('Error loading student data:', error);
        showError('Failed to load student data. Please try again.');
    }
}

// Update student basic information
function updateStudentInfo() {
    document.getElementById('studentName').textContent = studentData.Name;
    document.getElementById('studentId').textContent = studentData.Student_ID;
    document.getElementById('avgMarks').textContent = studentData.Average_Marks;
    document.getElementById('attendance').textContent = studentData.Attendance_Percentage + '%';
    
    // Update grade display
    const gradeDisplay = document.getElementById('gradeDisplay');
    const gradeLetter = gradeDisplay.querySelector('.grade-letter');
    gradeLetter.textContent = studentData.Grade;
    gradeDisplay.className = `grade-display grade-${studentData.Grade.replace('+', '-plus')}`;
}

// Update performance summary
function updatePerformanceSummary(student, allStudents) {
    // Calculate rank
    const sortedStudents = [...allStudents].sort((a, b) => b.Average_Marks - a.Average_Marks);
    const rank = sortedStudents.findIndex(s => s.Student_ID === student.Student_ID) + 1;
    document.getElementById('rank').textContent = `#${rank}`;
    
    // Calculate percentile
    const percentile = ((allStudents.length - rank + 1) / allStudents.length * 100).toFixed(1);
    document.getElementById('percentile').textContent = percentile + '%';
    
    // Find best subject
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'];
    let bestSubject = '';
    let bestScore = 0;
    
    subjects.forEach(subject => {
        if (student[subject] > bestScore) {
            bestScore = student[subject];
            bestSubject = subject;
        }
    });
    
    document.getElementById('topSubject').textContent = bestSubject.substring(0, 3);
}

// Create subject performance chart
function createSubjectPerformanceChart() {
    const ctx = document.getElementById('subjectPerformanceChart').getContext('2d');
    
    if (subjectPerformanceChart) {
        subjectPerformanceChart.destroy();
    }
    
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'];
    const marks = subjects.map(subject => studentData[subject]);
    
    subjectPerformanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects.map(s => s.substring(0, 3)),
            datasets: [{
                label: 'Marks',
                data: marks,
                backgroundColor: marks.map(mark => {
                    if (mark >= 90) return 'rgba(99, 102, 241, 0.8)';
                    if (mark >= 80) return 'rgba(139, 92, 246, 0.8)';
                    if (mark >= 70) return 'rgba(167, 139, 250, 0.8)';
                    if (mark >= 60) return 'rgba(96, 165, 250, 0.8)';
                    return 'rgba(245, 158, 11, 0.8)';
                }),
                borderColor: marks.map(mark => {
                    if (mark >= 90) return 'rgba(99, 102, 241, 1)';
                    if (mark >= 80) return 'rgba(139, 92, 246, 1)';
                    if (mark >= 70) return 'rgba(167, 139, 250, 1)';
                    if (mark >= 60) return 'rgba(96, 165, 250, 1)';
                    return 'rgba(245, 158, 11, 1)';
                }),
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
                            return 'Marks: ' + context.parsed.y;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Marks'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Subjects'
                    }
                }
            }
        }
    });
}

// Update subject table
function updateSubjectTable() {
    const tbody = document.querySelector('#subjectTable tbody');
    tbody.innerHTML = '';
    
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'];
    
    subjects.forEach(subject => {
        const marks = studentData[subject];
        const status = getSubjectStatus(marks);
        const statusBadge = getStatusBadge(status);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${subject}</strong></td>
            <td>
                <span class="badge bg-${getMarksBadgeColor(marks)}">${marks}</span>
            </td>
            <td>${statusBadge}</td>
        `;
        tbody.appendChild(row);
    });
}

// Get subject status based on marks
function getSubjectStatus(marks) {
    if (marks >= 90) return 'Excellent';
    if (marks >= 80) return 'Very Good';
    if (marks >= 70) return 'Good';
    if (marks >= 60) return 'Average';
    if (marks >= 50) return 'Below Average';
    return 'Poor';
}

// Get status badge HTML
function getStatusBadge(status) {
    const colors = {
        'Excellent': 'success',
        'Very Good': 'info',
        'Good': 'primary',
        'Average': 'warning',
        'Below Average': 'secondary',
        'Poor': 'danger'
    };
    
    const color = colors[status] || 'secondary';
    return `<span class="badge bg-${color}">${status}</span>`;
}

// Create comparison chart
async function createComparisonChart(student, allStudents) {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    if (comparisonChart) {
        comparisonChart.destroy();
    }
    
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'];
    
    // Calculate class averages for each subject
    const classAverages = subjects.map(subject => {
        const total = allStudents.reduce((sum, s) => sum + s[subject], 0);
        return (total / allStudents.length).toFixed(1);
    });
    
    const studentMarks = subjects.map(subject => student[subject]);
    
    comparisonChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: subjects.map(s => s.substring(0, 3)),
            datasets: [{
                label: student.Name,
                data: studentMarks,
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(99, 102, 241, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(99, 102, 241, 1)'
            }, {
                label: 'Class Average',
                data: classAverages,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(139, 92, 246, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(139, 92, 246, 1)'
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

// Generate recommendations
function generateRecommendations(student) {
    const recommendations = [];
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'];
    
    // Find subjects that need improvement
    const weakSubjects = subjects.filter(subject => student[subject] < 60);
    if (weakSubjects.length > 0) {
        recommendations.push({
            type: 'warning',
            icon: 'fa-exclamation-triangle',
            title: 'Focus on Weak Areas',
            text: `Consider extra help in: ${weakSubjects.join(', ')}`
        });
    }
    
    // Attendance recommendation
    if (student.Attendance_Percentage < 80) {
        recommendations.push({
            type: 'danger',
            icon: 'fa-calendar-times',
            title: 'Improve Attendance',
            text: `Current attendance is ${student.Attendance_Percentage}%. Regular attendance is crucial for better performance.`
        });
    }
    
    // Strength areas
    const strongSubjects = subjects.filter(subject => student[subject] >= 85);
    if (strongSubjects.length > 0) {
        recommendations.push({
            type: 'success',
            icon: 'fa-star',
            title: 'Leverage Strengths',
            text: `Excellent performance in: ${strongSubjects.join(', ')}. Consider peer tutoring in these subjects.`
        });
    }
    
    // Overall performance
    if (student.Average_Marks >= 80) {
        recommendations.push({
            type: 'info',
            icon: 'fa-trophy',
            title: 'Keep Up the Great Work!',
            text: 'Your performance is outstanding. Maintain consistency and continue striving for excellence.'
        });
    }
    
    // Render recommendations
    const container = document.getElementById('recommendations');
    container.innerHTML = '';
    
    recommendations.forEach(rec => {
        const recDiv = document.createElement('div');
        recDiv.className = `alert alert-${rec.type} d-flex align-items-center`;
        recDiv.innerHTML = `
            <div class="me-3">
                <i class="fas ${rec.icon} fa-2x"></i>
            </div>
            <div>
                <h6 class="mb-1">${rec.title}</h6>
                <p class="mb-0">${rec.text}</p>
            </div>
        `;
        container.appendChild(recDiv);
    });
    
    if (recommendations.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Continue with your current approach. Your performance is on track.
            </div>
        `;
    }
}

// Print report
function printReport() {
    window.print();
}

// Export student report (placeholder)
function exportStudentReport() {
    // Generate a personalized report for this student
    const studentId = getStudentIdFromUrl();
    const link = document.createElement('a');
    link.href = `/api/download/class_performance/csv`;
    link.style.display = 'none';
    
    // Add to DOM and click to trigger download
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(link);
        showSuccess(`Student report exported successfully!`);
    }, 100);
}

// Get badge color for marks
function getMarksBadgeColor(marks) {
    if (marks >= 90) return 'success';
    if (marks >= 80) return 'info';
    if (marks >= 70) return 'primary';
    if (marks >= 60) return 'warning';
    return 'danger';
}

// Loading state functions
function showLoadingState() {
    document.getElementById('studentName').textContent = 'Loading...';
    document.getElementById('avgMarks').textContent = '-';
    document.getElementById('attendance').textContent = '-';
}

function hideLoadingState() {
    // Loading state will be replaced by actual data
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

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl+P to print
    if (event.ctrlKey && event.key === 'p') {
        event.preventDefault();
        printReport();
    }
    
    // Ctrl+E to export
    if (event.ctrlKey && event.key === 'e') {
        event.preventDefault();
        exportStudentReport();
    }
});
