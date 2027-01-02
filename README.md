# CloudCost-AI – Cloud Cost Monitoring and Prediction

**Monitor cloud spending, predict future costs, detect anomalies, and optimize cloud expenses with AI-powered insights.**

CloudCost-AI is a web-based cloud cost monitoring and prediction platform designed to help users manage cloud expenses, analyze historical spending, identify unusual cost patterns, and forecast future costs using Machine Learning.

## 🚀 Live Demo

- **Frontend:** [(https://cloud-cost-ai-plum.vercel.app)]
- **Backend API:** https://cloudcost-ai-1.onrender.com
- **Backend Health Check:** https://cloudcost-ai-1.onrender.com/api/health

## 🚀 Key Features

- **Interactive Dashboard:** Monitor cloud spending, monthly budgets, and cost summaries.
- **Cost Management:** Add, view, edit, and delete cloud cost records.
- **CSV Import & Export:** Import and download cloud cost records.
- **PDF Reports:** Generate downloadable reports with formatted tables and spending summaries.
- **Cost Analytics:** Analyze historical spending and service-wise expenses.
- **AI Cost Prediction:** Forecast future expenses using Linear Regression.
- **Anomaly Detection:** Identify unusual changes in cloud spending.
- **Cost Optimization:** Get recommendations to reduce unnecessary expenses.
- **AWS Resources Dashboard:** View cloud resource information using demonstration data.
- **Settings:** Manage workspace preferences and default currency.
- **MongoDB Integration:** Store and manage cloud cost records.

## 📸 Project Screenshots

### 1. Dashboard
![Dashboard](screenshots/dashboard.png)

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
| Deployment | Vercel, Render |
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

Create a `.env` file inside the backend folder:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
node server.js
```

Backend runs locally at:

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

Open the local URL provided by Vite.

### 4. Machine Learning Setup

From the project root:

```bash
python -m venv ml-env
```

Activate the environment in Windows PowerShell:

```powershell
.\ml-env\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Refer to the scripts inside the `ml/` directory for model training and prediction.

## 🤖 Machine Learning

CloudCost-AI uses Machine Learning to analyze historical cloud spending and estimate future costs.

Current capabilities:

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

## ☁️ Deployment Architecture

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The frontend communicates with the deployed backend through REST APIs, while MongoDB Atlas stores application cost records.

## 🔐 Security

- Store database credentials in environment variables.
- Never upload `.env` files or private database credentials to GitHub.
- Avoid uploading sensitive real billing information.

## 📌 Current Project Status

Implemented features:

- React-based interactive dashboard.
- Cost management and database integration.
- CSV import and export.
- PDF report generation.
- Machine Learning-based cost prediction.
- Anomaly detection.
- Cost optimization recommendations.
- Workspace settings.
- Frontend and backend deployment.

**Important:** Live AWS Cost Explorer integration is not implemented yet. AWS resource information currently uses demonstration data, and the application works with stored cost records.

## 🔮 Future Enhancements

- AWS Cost Explorer API integration.
- Azure and Google Cloud billing integration.
- Advanced Machine Learning forecasting.
- User authentication and role-based access.
- Automated cost alerts.
- Enhanced reporting and analytics.

## 👨‍💻 Author

**Shivam Pal**

B.Tech – Computer Science and Engineering  
Specialization: Cloud Computing

GitHub: https://github.com/shivampal149923-spec

---

⭐ If you find this project interesting, feel free to explore the repository and share your feedback.