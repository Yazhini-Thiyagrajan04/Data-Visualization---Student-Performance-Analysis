import pandas as pd
import numpy as np
import json
from flask import Flask, render_template, jsonify, send_file, make_response
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64
from datetime import datetime
from report_generator import ReportGenerator

app = Flask(__name__)

class StudentDataProcessor:
    def __init__(self, csv_file='data/student_data.csv'):
        self.df = pd.read_csv(csv_file)
        self.subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']
        
    def get_subject_wise_marks(self):
        """Get average marks for each subject"""
        subject_averages = {}
        for subject in self.subjects:
            subject_averages[subject] = round(self.df[subject].mean(), 1)
        return subject_averages
    
    def get_grade_distribution(self):
        """Get distribution of grades"""
        grade_counts = self.df['Grade'].value_counts().to_dict()
        return grade_counts
    
    def get_attendance_vs_marks_data(self):
        """Get attendance vs marks data for scatter plot"""
        data = []
        for _, student in self.df.iterrows():
            data.append({
                'x': student['Attendance_Percentage'],
                'y': student['Average_Marks'],
                'name': student['Name'],
                'grade': student['Grade']
            })
        return data
    
    def get_topper_data(self):
        """Get data for top 5 students"""
        top_students = self.df.nlargest(5, 'Average_Marks')
        data = []
        for _, student in top_students.iterrows():
            student_data = {
                'name': student['Name'],
                'average': student['Average_Marks'],
                'attendance': student['Attendance_Percentage'],
                'grade': student['Grade']
            }
            # Add subject marks
            for subject in self.subjects:
                student_data[subject] = student[subject]
            data.append(student_data)
        return data
    
    def get_class_statistics(self):
        """Get overall class statistics"""
        return {
            'total_students': len(self.df),
            'average_attendance': round(self.df['Attendance_Percentage'].mean(), 1),
            'average_marks': round(self.df['Average_Marks'].mean(), 1),
            'highest_marks': self.df['Average_Marks'].max(),
            'lowest_marks': self.df['Average_Marks'].min()
        }

# Create global processor instance
processor = StudentDataProcessor()

@app.route('/')
def dashboard():
    """Render the main dashboard"""
    return render_template('dashboard.html')

@app.route('/students')
def students_list():
    """Render the students list page"""
    return render_template('students.html')

@app.route('/student/<int:student_id>')
def student_detail(student_id):
    """Render individual student detail page"""
    return render_template('student_detail.html')

@app.route('/reports')
def reports():
    """Render the reports page"""
    return render_template('reports.html')

@app.route('/api/subject-marks')
def api_subject_marks():
    """API endpoint for subject-wise marks data"""
    return jsonify(processor.get_subject_wise_marks())

@app.route('/api/grade-distribution')
def api_grade_distribution():
    """API endpoint for grade distribution"""
    return jsonify(processor.get_grade_distribution())

@app.route('/api/attendance-marks')
def api_attendance_marks():
    """API endpoint for attendance vs marks data"""
    return jsonify(processor.get_attendance_vs_marks_data())

@app.route('/api/toppers')
def api_toppers():
    """API endpoint for top performers"""
    return jsonify(processor.get_topper_data())

@app.route('/api/statistics')
def api_statistics():
    """API endpoint for class statistics"""
    return jsonify(processor.get_class_statistics())

@app.route('/api/all-students')
def api_all_students():
    """API endpoint for all students data"""
    return jsonify(processor.df.to_dict('records'))

@app.route('/api/student/<int:student_id>')
def api_student_detail(student_id):
    """API endpoint for individual student data"""
    student = processor.df[processor.df['Student_ID'] == student_id]
    if student.empty:
        return jsonify({'error': 'Student not found'}), 404
    return jsonify(student.iloc[0].to_dict())

@app.route('/api/download/<report_type>/<format>')
def api_download_report(report_type, format):
    """API endpoint for downloading reports"""
    try:
        generator = ReportGenerator(processor)
        
        if format.lower() == 'csv':
            if report_type == 'class_performance':
                csv_data = generator.generate_class_performance_csv()
                filename = f'class_performance_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            elif report_type == 'subject_analysis':
                # Default to first subject
                subject = 'Mathematics'
                csv_data = generator.generate_subject_analysis_csv(subject)
                filename = f'{subject.lower()}_analysis_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            elif report_type == 'attendance_report':
                csv_data = generator.generate_attendance_report_csv()
                filename = f'attendance_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            elif report_type == 'top_performers':
                csv_data = generator.generate_top_performers_csv()
                filename = f'top_performers_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            elif report_type == 'at_risk_students':
                csv_data = generator.generate_at_risk_students_csv()
                filename = f'at_risk_students_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            else:
                return jsonify({'error': 'Report type not supported'}), 400
            
            # Create CSV file response
            output = io.StringIO(csv_data)
            output.seek(0)
            
            return send_file(
                io.BytesIO(output.getvalue().encode('utf-8')),
                mimetype='text/csv',
                as_attachment=True,
                download_name=filename
            )
            
        elif format.lower() == 'json':
            json_data = generator.generate_json_report(report_type)
            filename = f'{report_type}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
            
            return send_file(
                io.BytesIO(json_data.encode('utf-8')),
                mimetype='application/json',
                as_attachment=True,
                download_name=filename
            )
            
        elif format.lower() == 'excel':
            # For now, return CSV that can be opened in Excel
            csv_data = generator.generate_excel_report(report_type)
            filename = f'{report_type}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            
            return send_file(
                io.BytesIO(csv_data.encode('utf-8')),
                mimetype='text/csv',
                as_attachment=True,
                download_name=filename
            )
            
        else:
            return jsonify({'error': 'Format not supported'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/students')
def api_export_students():
    """Export all students data as CSV"""
    try:
        output = io.StringIO()
        processor.df.to_csv(output, index=False)
        output.seek(0)
        
        filename = f'students_data_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        
        return send_file(
            io.BytesIO(output.getvalue().encode('utf-8')),
            mimetype='text/csv',
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def create_matplotlib_visualizations():
    """Create static visualizations using matplotlib/seaborn"""
    processor = StudentDataProcessor()
    
    # Set style
    plt.style.use('seaborn-v0_8')
    sns.set_palette("husl")
    
    # 1. Subject-wise marks bar chart
    plt.figure(figsize=(12, 6))
    subject_marks = processor.get_subject_wise_marks()
    subjects = list(subject_marks.keys())
    marks = list(subject_marks.values())
    
    bars = plt.bar(subjects, marks, color=sns.color_palette("husl", len(subjects)))
    plt.title('Average Marks by Subject', fontsize=16, fontweight='bold')
    plt.xlabel('Subjects', fontsize=12)
    plt.ylabel('Average Marks', fontsize=12)
    plt.xticks(rotation=45)
    plt.ylim(0, 100)
    
    # Add value labels on bars
    for bar, mark in zip(bars, marks):
        plt.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1, 
                f'{mark}', ha='center', va='bottom', fontweight='bold')
    
    plt.tight_layout()
    plt.savefig('static/subject_marks.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    # 2. Grade distribution pie chart
    plt.figure(figsize=(10, 8))
    grade_dist = processor.get_grade_distribution()
    grades = list(grade_dist.keys())
    counts = list(grade_dist.values())
    
    colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#DDA0DD']
    wedges, texts, autotexts = plt.pie(counts, labels=grades, autopct='%1.1f%%', 
                                      colors=colors[:len(grades)], startangle=90)
    
    plt.title('Grade Distribution', fontsize=16, fontweight='bold')
    plt.axis('equal')
    
    # Make percentage text bold
    for autotext in autotexts:
        autotext.set_color('white')
        autotext.set_fontweight('bold')
    
    plt.tight_layout()
    plt.savefig('static/grade_distribution.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    # 3. Attendance vs Marks scatter plot
    plt.figure(figsize=(12, 8))
    attendance_data = processor.get_attendance_vs_marks_data()
    
    # Extract data
    attendance = [point['x'] for point in attendance_data]
    marks = [point['y'] for point in attendance_data]
    grades = [point['grade'] for point in attendance_data]
    
    # Color mapping for grades
    grade_colors = {'A+': '#FF6B6B', 'A': '#4ECDC4', 'B': '#45B7D1', 
                   'C': '#96CEB4', 'D': '#FECA57', 'F': '#DDA0DD'}
    colors = [grade_colors.get(grade, '#95A5A6') for grade in grades]
    
    scatter = plt.scatter(attendance, marks, c=colors, alpha=0.7, s=60)
    plt.title('Attendance vs Average Marks', fontsize=16, fontweight='bold')
    plt.xlabel('Attendance Percentage', fontsize=12)
    plt.ylabel('Average Marks', fontsize=12)
    plt.grid(True, alpha=0.3)
    
    # Add trend line
    z = np.polyfit(attendance, marks, 1)
    p = np.poly1d(z)
    plt.plot(attendance, p(attendance), "r--", alpha=0.8, linewidth=2)
    
    plt.tight_layout()
    plt.savefig('static/attendance_marks.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    print("Matplotlib visualizations saved to static/ directory")

if __name__ == '__main__':
    # Create static visualizations
    create_matplotlib_visualizations()
    
    # Run Flask app
    print("Starting Flask server on http://localhost:5000")
    app.run(debug=True, port=5000)
