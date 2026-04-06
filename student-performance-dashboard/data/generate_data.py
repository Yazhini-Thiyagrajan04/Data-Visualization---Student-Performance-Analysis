import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

def generate_student_data(num_students=50):
    """Generate sample student data with marks, attendance, and grades"""
    
    # Subjects
    subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science']
    
    # Indian student names
    first_names = ['Asha', 'Rani', 'Yazhini', 'Rajalakshmi', 'Priya', 'Anjali', 'Kavita', 'Meera', 
                   'Sneha', 'Divya', 'Neha', 'Pooja', 'Kavya', 'Shreya', 'Aditi', 'Isha',
                   'Riya', 'Tanvi', 'Muskan', 'Aarohi', 'Diya', 'Ananya', 'Bhavya', 'Charvi',
                   'Drishti', 'Esha', 'Falguni', 'Gauri', 'Heena', 'Ishita', 'Jhanvi', 'Krisha',
                   'Lavanya', 'Manya', 'Nisha', 'Ojasvi', 'Prisha', 'Qudsia', 'Rashmi', 'Saumya',
                   'Trisha', 'Urvashi', 'Vanya', 'Wafa', 'Xenia', 'Yamini', 'Zara', 'Aisha']
    last_names = ['Sharma', 'Verma', 'Gupta', 'Agarwal', 'Jain', 'Shah', 'Patel', 'Singh',
                  'Kumar', 'Reddy', 'Nair', 'Menon', 'Iyer', 'Pillai', 'Mishra', 'Chaturvedi',
                  'Tripathi', 'Dubey', 'Chopra', 'Malhotra', 'Khanna', 'Kapoor', 'Bhatia', 'Seth',
                  'Bansal', 'Goel', 'Grover', 'Handa', 'Kaur', 'Arora', 'Chadha', 'Dutta',
                  'Ghosh', 'Mukherjee', 'Banerjee', 'Chatterjee', 'Sengupta', 'Das', 'Paul', 'Bose']
    
    students = []
    student_id = 1
    
    for i in range(num_students):
        # Generate student name
        name = f"{random.choice(first_names)} {random.choice(last_names)}"
        
        # Generate attendance percentage (60-100%)
        attendance = round(random.uniform(60, 100), 1)
        
        # Generate marks for each subject (35-100)
        marks_data = {}
        total_marks = 0
        
        for subject in subjects:
            # Some correlation between attendance and marks
            base_mark = random.uniform(35, 100)
            attendance_factor = (attendance - 60) / 40  # 0 to 1
            mark = min(100, max(35, base_mark + (attendance_factor * 15) + random.uniform(-10, 10)))
            marks_data[subject] = round(mark, 1)
            total_marks += mark
        
        # Calculate average and grade
        average = round(total_marks / len(subjects), 1)
        
        if average >= 90:
            grade = 'A+'
        elif average >= 80:
            grade = 'A'
        elif average >= 70:
            grade = 'B'
        elif average >= 60:
            grade = 'C'
        elif average >= 50:
            grade = 'D'
        else:
            grade = 'F'
        
        student = {
            'Student_ID': student_id,
            'Name': name,
            'Attendance_Percentage': attendance,
            'Average_Marks': average,
            'Grade': grade
        }
        
        # Add subject marks
        for subject in subjects:
            student[subject] = marks_data[subject]
        
        students.append(student)
        student_id += 1
    
    # Create DataFrame
    df = pd.DataFrame(students)
    
    # Save to CSV
    df.to_csv('data/student_data.csv', index=False)
    print(f"Generated data for {num_students} students")
    print(f"Data saved to data/student_data.csv")
    
    # Display summary statistics
    print("\nSummary Statistics:")
    print(f"Average Attendance: {df['Attendance_Percentage'].mean():.1f}%")
    print(f"Average Marks: {df['Average_Marks'].mean():.1f}")
    print(f"Grade Distribution:")
    print(df['Grade'].value_counts().sort_index())
    
    return df

if __name__ == "__main__":
    # Generate sample data
    student_data = generate_student_data(50)
    
    # Display first few rows
    print("\nSample Data:")
    print(student_data.head())
