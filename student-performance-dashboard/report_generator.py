import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import io
import csv
import json
from flask import send_file, make_response

class ReportGenerator:
    def __init__(self, data_processor):
        self.processor = data_processor
        self.df = data_processor.df
        
    def generate_class_performance_csv(self):
        """Generate CSV report for class performance"""
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow(['Student Performance Report'])
        writer.writerow(['Generated on:', datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
        writer.writerow([])
        
        # Write summary statistics
        stats = self.processor.get_class_statistics()
        writer.writerow(['Class Summary'])
        writer.writerow(['Total Students', stats['total_students']])
        writer.writerow(['Average Attendance', f"{stats['average_attendance']}%"])
        writer.writerow(['Average Marks', stats['average_marks']])
        writer.writerow(['Highest Score', stats['highest_marks']])
        writer.writerow(['Lowest Score', stats['lowest_marks']])
        writer.writerow([])
        
        # Write grade distribution
        grade_dist = self.processor.get_grade_distribution()
        writer.writerow(['Grade Distribution'])
        writer.writerow(['Grade', 'Count', 'Percentage'])
        total = sum(grade_dist.values())
        for grade in ['A+', 'A', 'B', 'C', 'D', 'F']:
            count = grade_dist.get(grade, 0)
            percentage = (count / total * 100) if total > 0 else 0
            writer.writerow([grade, count, f"{percentage:.1f}%"])
        writer.writerow([])
        
        # Write subject-wise performance
        subject_marks = self.processor.get_subject_wise_marks()
        writer.writerow(['Subject-wise Performance'])
        writer.writerow(['Subject', 'Average Marks'])
        for subject, marks in subject_marks.items():
            writer.writerow([subject, marks])
        writer.writerow([])
        
        # Write individual student data
        writer.writerow(['Individual Student Performance'])
        headers = ['Student_ID', 'Name', 'Attendance_Percentage', 'Average_Marks', 'Grade'] + \
                 ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']
        writer.writerow(headers)
        
        # Sort students by average marks (descending)
        sorted_df = self.df.sort_values('Average_Marks', ascending=False)
        for _, student in sorted_df.iterrows():
            row = [
                student['Student_ID'],
                student['Name'],
                student['Attendance_Percentage'],
                student['Average_Marks'],
                student['Grade']
            ]
            for subject in ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']:
                row.append(student[subject])
            writer.writerow(row)
        
        output.seek(0)
        return output.getvalue()
    
    def generate_subject_analysis_csv(self, subject):
        """Generate CSV report for specific subject analysis"""
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([f'{subject} Performance Analysis'])
        writer.writerow(['Generated on:', datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
        writer.writerow([])
        
        # Subject statistics
        subject_data = self.df[subject]
        writer.writerow([f'{subject} Statistics'])
        writer.writerow(['Average Mark', f"{subject_data.mean():.2f}"])
        writer.writerow(['Highest Mark', subject_data.max()])
        writer.writerow(['Lowest Mark', subject_data.min()])
        writer.writerow(['Standard Deviation', f"{subject_data.std():.2f}"])
        writer.writerow(['Pass Rate (60+)', f"{(subject_data >= 60).sum()}/{len(subject_data)} ({(subject_data >= 60).mean()*100:.1f}%)"])
        writer.writerow(['Distinction (80+)', f"{(subject_data >= 80).sum()}/{len(subject_data)} ({(subject_data >= 80).mean()*100:.1f}%)"])
        writer.writerow([])
        
        # Grade distribution for this subject
        writer.writerow([f'{subject} Grade Distribution'])
        writer.writerow(['Grade Range', 'Count', 'Percentage'])
        grade_ranges = [
            ('90-100 (A+)', (subject_data >= 90).sum()),
            ('80-89 (A)', ((subject_data >= 80) & (subject_data < 90)).sum()),
            ('70-79 (B)', ((subject_data >= 70) & (subject_data < 80)).sum()),
            ('60-69 (C)', ((subject_data >= 60) & (subject_data < 70)).sum()),
            ('50-59 (D)', ((subject_data >= 50) & (subject_data < 60)).sum()),
            ('Below 50 (F)', (subject_data < 50).sum())
        ]
        
        for grade_range, count in grade_ranges:
            percentage = (count / len(subject_data) * 100) if len(subject_data) > 0 else 0
            writer.writerow([grade_range, count, f"{percentage:.1f}%"])
        writer.writerow([])
        
        # Student performance in this subject
        writer.writerow([f'Student Performance in {subject}'])
        writer.writerow(['Rank', 'Student_ID', 'Name', 'Marks', 'Grade', 'Attendance'])
        
        # Sort by subject marks
        sorted_df = self.df.sort_values(subject, ascending=False)
        for rank, (_, student) in enumerate(sorted_df.iterrows(), 1):
            marks = student[subject]
            if marks >= 90:
                grade = 'A+'
            elif marks >= 80:
                grade = 'A'
            elif marks >= 70:
                grade = 'B'
            elif marks >= 60:
                grade = 'C'
            elif marks >= 50:
                grade = 'D'
            else:
                grade = 'F'
            
            writer.writerow([rank, student['Student_ID'], student['Name'], marks, grade, student['Attendance_Percentage']])
        
        output.seek(0)
        return output.getvalue()
    
    def generate_attendance_report_csv(self):
        """Generate CSV report for attendance analysis"""
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow(['Attendance Analysis Report'])
        writer.writerow(['Generated on:', datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
        writer.writerow([])
        
        # Attendance statistics
        attendance_data = self.df['Attendance_Percentage']
        writer.writerow(['Attendance Statistics'])
        writer.writerow(['Average Attendance', f"{attendance_data.mean():.2f}%"])
        writer.writerow(['Highest Attendance', f"{attendance_data.max()}%"])
        writer.writerow(['Lowest Attendance', f"{attendance_data.min()}%"])
        writer.writerow(['Standard Deviation', f"{attendance_data.std():.2f}%"])
        writer.writerow([])
        
        # Attendance ranges
        writer.writerow(['Attendance Distribution'])
        writer.writerow(['Range', 'Count', 'Percentage', 'Average Marks'])
        
        ranges = [
            ('90-100%', (attendance_data >= 90) & (attendance_data <= 100)),
            ('80-89%', (attendance_data >= 80) & (attendance_data < 90)),
            ('70-79%', (attendance_data >= 70) & (attendance_data < 80)),
            ('60-69%', (attendance_data >= 60) & (attendance_data < 70)),
            ('Below 60%', attendance_data < 60)
        ]
        
        for range_name, mask in ranges:
            count = mask.sum()
            percentage = (count / len(self.df) * 100) if len(self.df) > 0 else 0
            avg_marks = self.df.loc[mask, 'Average_Marks'].mean() if count > 0 else 0
            writer.writerow([range_name, count, f"{percentage:.1f}%", f"{avg_marks:.2f}" if avg_marks else 'N/A'])
        writer.writerow([])
        
        # Students with low attendance
        writer.writerow(['Students with Attendance Below 75%'])
        writer.writerow(['Student_ID', 'Name', 'Attendance %', 'Average Marks', 'Grade'])
        
        low_attendance = self.df[self.df['Attendance_Percentage'] < 75].sort_values('Attendance_Percentage')
        for _, student in low_attendance.iterrows():
            writer.writerow([
                student['Student_ID'],
                student['Name'],
                student['Attendance_Percentage'],
                student['Average_Marks'],
                student['Grade']
            ])
        
        output.seek(0)
        return output.getvalue()
    
    def generate_top_performers_csv(self, top_n=10):
        """Generate CSV report for top performers"""
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([f'Top {top_n} Performers Report'])
        writer.writerow(['Generated on:', datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
        writer.writerow([])
        
        # Get top performers
        top_students = self.df.nlargest(top_n, 'Average_Marks')
        
        # Summary
        writer.writerow(['Top Performers Summary'])
        writer.writerow(['Total Students', len(self.df)])
        writer.writerow(['Top Performers Shown', len(top_students)])
        writer.writerow(['Highest Average', top_students['Average_Marks'].max()])
        writer.writerow(['Lowest in Top List', top_students['Average_Marks'].min()])
        writer.writerow([])
        
        # Individual top performers
        writer.writerow(['Top Performers Details'])
        writer.writerow(['Rank', 'Student_ID', 'Name', 'Average Marks', 'Attendance %', 'Grade'] + 
                       ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'])
        
        for rank, (_, student) in enumerate(top_students.iterrows(), 1):
            row = [
                rank,
                student['Student_ID'],
                student['Name'],
                student['Average_Marks'],
                student['Attendance_Percentage'],
                student['Grade']
            ]
            for subject in ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']:
                row.append(student[subject])
            writer.writerow(row)
        
        output.seek(0)
        return output.getvalue()
    
    def generate_at_risk_students_csv(self):
        """Generate CSV report for at-risk students"""
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow(['At-Risk Students Report'])
        writer.writerow(['Generated on:', datetime.now().strftime('%Y-%m-%d %H:%M:%S')])
        writer.writerow(['Criteria: Average < 50 OR Attendance < 70%'])
        writer.writerow([])
        
        # Identify at-risk students
        at_risk = self.df[(self.df['Average_Marks'] < 50) | (self.df['Attendance_Percentage'] < 70)]
        at_risk_sorted = at_risk.sort_values('Average_Marks')
        
        # Summary
        writer.writerow(['At-Risk Students Summary'])
        writer.writerow(['Total Students', len(self.df)])
        writer.writerow(['At-Risk Students', len(at_risk)])
        writer.writerow(['Percentage', f"{len(at_risk)/len(self.df)*100:.1f}%"])
        writer.writerow([])
        
        # Risk categories
        writer.writerow(['Risk Categories'])
        writer.writerow(['Category', 'Count', 'Percentage'])
        
        academic_risk = self.df[self.df['Average_Marks'] < 50]
        attendance_risk = self.df[self.df['Attendance_Percentage'] < 70]
        both_risk = self.df[(self.df['Average_Marks'] < 50) & (self.df['Attendance_Percentage'] < 70)]
        
        writer.writerow(['Academic Risk (<50% marks)', len(academic_risk), f"{len(academic_risk)/len(self.df)*100:.1f}%"])
        writer.writerow(['Attendance Risk (<70%)', len(attendance_risk), f"{len(attendance_risk)/len(self.df)*100:.1f}%"])
        writer.writerow(['Both Risks', len(both_risk), f"{len(both_risk)/len(self.df)*100:.1f}%"])
        writer.writerow([])
        
        # Individual at-risk students
        writer.writerow(['At-Risk Students Details'])
        writer.writerow(['Student_ID', 'Name', 'Average Marks', 'Attendance %', 'Grade', 'Risk Factors'] + 
                       ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science'])
        
        for _, student in at_risk_sorted.iterrows():
            risk_factors = []
            if student['Average_Marks'] < 50:
                risk_factors.append('Academic')
            if student['Attendance_Percentage'] < 70:
                risk_factors.append('Attendance')
            
            row = [
                student['Student_ID'],
                student['Name'],
                student['Average_Marks'],
                student['Attendance_Percentage'],
                student['Grade'],
                ', '.join(risk_factors)
            ]
            for subject in ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']:
                row.append(student[subject])
            writer.writerow(row)
        
        output.seek(0)
        return output.getvalue()
    
    def generate_excel_report(self, report_type):
        """Generate Excel report (placeholder - would need openpyxl)"""
        # For now, return CSV data that can be saved as Excel
        if report_type == 'class_performance':
            return self.generate_class_performance_csv()
        elif report_type == 'subject_analysis':
            # Would need subject parameter
            return self.generate_class_performance_csv()
        elif report_type == 'attendance_report':
            return self.generate_attendance_report_csv()
        elif report_type == 'top_performers':
            return self.generate_top_performers_csv()
        elif report_type == 'at_risk_students':
            return self.generate_at_risk_students_csv()
        else:
            return self.generate_class_performance_csv()
    
    def generate_json_report(self, report_type):
        """Generate JSON report"""
        if report_type == 'class_performance':
            data = {
                'report_type': 'class_performance',
                'generated_on': datetime.now().isoformat(),
                'statistics': self.processor.get_class_statistics(),
                'grade_distribution': self.processor.get_grade_distribution(),
                'subject_marks': self.processor.get_subject_wise_marks(),
                'students': self.df.sort_values('Average_Marks', ascending=False).to_dict('records')
            }
        elif report_type == 'attendance_report':
            data = {
                'report_type': 'attendance_report',
                'generated_on': datetime.now().isoformat(),
                'attendance_stats': {
                    'average': self.df['Attendance_Percentage'].mean(),
                    'highest': self.df['Attendance_Percentage'].max(),
                    'lowest': self.df['Attendance_Percentage'].min(),
                    'std_dev': self.df['Attendance_Percentage'].std()
                },
                'students': self.df.sort_values('Attendance_Percentage', ascending=False).to_dict('records')
            }
        else:
            data = {'error': 'Report type not supported'}
        
        return json.dumps(data, indent=2, default=str)
