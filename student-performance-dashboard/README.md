# Student Performance Dashboard

A comprehensive web-based dashboard for visualizing student academic performance with interactive charts and real-time data analysis.

## Features

### 📊 Visualizations
- **Subject-wise Marks**: Bar chart showing average marks across different subjects
- **Grade Distribution**: Pie chart displaying the distribution of student grades
- **Attendance vs Marks**: Scatter plot correlating attendance percentage with academic performance
- **Top Performers**: Detailed table showcasing top 5 students with comprehensive metrics

### 📈 Key Metrics
- Total student count
- Class average attendance
- Class average marks
- Highest and lowest scores
- Individual subject performance

### 🎨 Design Features
- Responsive design for all devices
- Modern UI with Bootstrap 5
- Interactive Chart.js visualizations
- Real-time data updates
- Smooth animations and transitions

## Technology Stack

### Backend
- **Python 3.8+**
- **Flask** - Web framework
- **Pandas** - Data manipulation
- **NumPy** - Numerical computations
- **Matplotlib** - Static visualizations
- **Seaborn** - Statistical plotting

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with custom animations
- **JavaScript ES6+** - Interactivity
- **Bootstrap 5** - UI framework
- **Chart.js** - Interactive charts
- **Font Awesome** - Icons

## Project Structure

```
student-performance-dashboard/
├── data/
│   ├── generate_data.py          # Sample data generator
│   └── student_data.csv         # Generated student data
├── static/
│   ├── css/
│   │   └── dashboard.css         # Custom styles
│   └── js/
│       └── dashboard.js          # Frontend JavaScript
├── templates/
│   └── dashboard.html            # Main dashboard template
├── data_processor.py             # Flask app and data processing
├── requirements.txt              # Python dependencies
└── README.md                    # This file
```

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Setup Steps

1. **Clone or download the project**
   ```bash
   # Navigate to your desired directory
   cd d:\Data
   # The project should already be in student-performance-dashboard/
   ```

2. **Create and activate virtual environment** (recommended)
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate virtual environment (Windows)
   venv\Scripts\activate
   
   # Activate virtual environment (Linux/Mac)
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   cd student-performance-dashboard
   pip install -r requirements.txt
   ```

4. **Generate sample data** (if not already generated)
   ```bash
   python data/generate_data.py
   ```

5. **Run the application**
   ```bash
   python data_processor.py
   ```

6. **Access the dashboard**
   Open your web browser and navigate to:
   ```
   http://localhost:5000
   ```

## Usage

### Starting the Application
1. Make sure all dependencies are installed
2. Run the Flask application: `python data_processor.py`
3. Open your browser and go to `http://localhost:5000`

### Dashboard Features

#### Statistics Cards
- **Total Students**: Shows the total number of students in the dataset
- **Average Attendance**: Displays class average attendance percentage
- **Average Marks**: Shows class average marks across all subjects
- **Highest Score**: Displays the highest average marks achieved

#### Interactive Charts
- **Subject-wise Marks**: Click on bars to see exact values
- **Grade Distribution**: Hover over segments for detailed percentages
- **Attendance vs Marks**: Interactive scatter plot with grade-based color coding
- **Top Performers Table**: Comprehensive view of top 5 students with all subject marks

### Data Management

#### Adding New Data
1. Update the `student_data.csv` file with new student records
2. Refresh the dashboard to see updated visualizations

#### Data Format
The CSV file should contain the following columns:
- `Student_ID`: Unique identifier
- `Name`: Student name
- `Attendance_Percentage`: Attendance percentage (0-100)
- `Average_Marks`: Average marks across subjects
- `Grade`: Overall grade (A+, A, B, C, D, F)
- Subject columns: `Mathematics`, `Physics`, `Chemistry`, `Biology`, `English`, `History`, `Computer Science`

## API Endpoints

The application provides RESTful API endpoints for data access:

- `GET /api/subject-marks` - Returns average marks by subject
- `GET /api/grade-distribution` - Returns grade distribution data
- `GET /api/attendance-marks` - Returns attendance vs marks correlation data
- `GET /api/toppers` - Returns top 5 performers
- `GET /api/statistics` - Returns overall class statistics

## Customization

### Adding New Subjects
1. Update the `subjects` list in `data_processor.py`
2. Regenerate the data using `generate_data.py`
3. Update the frontend if needed

### Modifying Visualizations
- **Chart colors**: Modify in `static/js/dashboard.js`
- **Chart types**: Update Chart.js configurations
- **Styling**: Edit `static/css/dashboard.css`

### Adding New Charts
1. Create new API endpoint in `data_processor.py`
2. Add chart container in `templates/dashboard.html`
3. Implement chart logic in `static/js/dashboard.js`

## Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the port in `data_processor.py`: `app.run(port=5001)`

2. **Module not found errors**
   - Ensure virtual environment is activated
   - Run `pip install -r requirements.txt` again

3. **Data not loading**
   - Check if `student_data.csv` exists in the `data/` directory
   - Verify CSV format matches expected structure

4. **Charts not displaying**
   - Check browser console for JavaScript errors
   - Ensure Chart.js library is loading correctly

### Performance Tips
- For large datasets (>1000 students), consider implementing pagination
- Use browser caching for static assets
- Optimize data processing in the backend

## Contributing

To contribute to this project:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:
- Check the troubleshooting section
- Review the code comments
- Test with the provided sample data

---

**Happy Coding!** 🎓📊
