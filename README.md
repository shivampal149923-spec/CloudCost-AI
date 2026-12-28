# CloudCost-AI – Cloud Cost Monitoring and Prediction

**Monitor cloud spending, predict future costs, detect anomalies, and optimize cloud expenses with AI-powered insights.**

CloudCost-AI is a web-based cloud cost monitoring and prediction platform developed to help users manage cloud expenses, analyze historical spending, identify unusual cost patterns, and forecast future costs using Machine Learning.

## 🚀 Key Features

- **Interactive Dashboard:** View cloud spending, monthly budgets, and cost summaries.
- **Cost Management:** Add, view, edit, and delete cloud cost records.
- **CSV Import:** Import cloud cost records through CSV files.
- **CSV Export:** Download cost records as CSV reports.
- **Professional PDF Reports:** Generate downloadable PDF reports with formatted tables, spending summaries, and page numbers.
- **Cost Analytics:** Analyze historical cloud spending and service-wise expenses.
- **AI Cost Prediction:** Forecast future cloud expenses using Linear Regression.
- **Anomaly Detection:** Identify unusual changes in cloud spending.
- **Cost Optimization Recommendations:** Get suggestions to reduce unnecessary cloud expenses.
- **AWS Resources Dashboard:** View cloud resource information using demonstration data.
- **Settings:** Manage workspace preferences and default currency.
- **MongoDB Integration:** Store and manage cloud cost records.

## 📸 Project Screenshots

### 1. Dashboard
![CloudCost AI Dashboard](screenshots/dashboard.png)

### 2. Cost Management
![Cost Management](screenshots/cost-management.png)

### 3. Cost Analytics
![Cost Analytics](screenshots/cost-analytics.png)

### 4. AI Predictions
![AI Predictions](screenshots/ai-predictions.png)

### 5. Anomaly Detection
![Anomaly Detection](screenshots/anomaly-detection.png)

### 6. Cost Optimization Recommendations
![Recommendations](screenshots/recommendations.png)

### 7. AWS Resources
![AWS Resources](screenshots/aws-resources.png)


## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Machine Learning | Python, Pandas, NumPy, Scikit-learn |
| Visualization | Recharts |
| PDF Generation | jsPDF, jsPDF-AutoTable |
| HTTP Requests | Axios |
| Version Control | Git, GitHub |

## 📂 Project Structure

```text
CloudCost-AI/
│
├── backend/
│   ├── routes/
│   ├── models/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── App.jsx
│   └── package.json
│
├── ml/
│   ├── train_model.py
│   └── models/
│
├── linux/
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shivampal149923-spec/CloudCost-AI.git

cd CloudCost-AI
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm.cmd exec nodemon -- server.js
```

The backend will run on:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

### 4. Machine Learning Setup

Create and activate a Python virtual environment from the project root:

```bash
python -m venv ml-env
```

Windows PowerShell:

```powershell
.\ml-env\Scripts\Activate.ps1
```

Install the required Python dependencies:

```bash
pip install -r requirements.txt
```

Refer to the scripts in the `ml/` directory for model training and prediction.

## 🤖 Machine Learning

CloudCost-AI uses Machine Learning to analyze historical cloud spending and estimate future costs.

Current capabilities include:

- Historical cloud cost analysis.
- Linear Regression-based cost prediction.
- Mean Absolute Error (MAE) evaluation.
- Unusual spending pattern detection.
- Cost optimization recommendations.

## 📊 Reports and Analytics

Users can generate:

- CSV reports containing cloud cost records.
- PDF reports with formatted cost tables.
- Historical spending summaries.
- Service-wise cost information.

## 🔐 Security

- Keep database credentials inside environment variables.
- Never upload `.env` files or private database credentials to GitHub.
- Do not upload real billing information without removing sensitive details.

## 📌 Current Project Status

The following features have been implemented:

- React-based dashboard.
- Cost management and database integration.
- CSV import and export.
- Professional PDF report generation.
- Machine Learning-based cost prediction.
- Anomaly detection.
- Cost optimization recommendations.
- Workspace settings.

**Important:** Live AWS Cost Explorer integration and cloud deployment are not currently implemented. AWS resource information currently uses demonstration data, and the application works with stored cost records.

## 🔮 Future Enhancements

- AWS Cost Explorer API integration.
- Azure and Google Cloud billing integration.
- Advanced Machine Learning forecasting.
- User authentication and role-based access.
- Cloud deployment.
- Automated cost alerts.
- Enhanced reporting and analytics.

## 👨‍💻 Author

**Shivam Pal**

B.Tech – Computer Science and Engineering  
Specialization: Cloud Computing

GitHub: https://github.com/shivampal149923-spec

---

⭐ If you find this project interesting, feel free to explore the repository and share your feedback.