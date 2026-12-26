# CloudCost AI

Find wasted cloud spend and get AI-powered advice on how to cut it.

CloudCost AI reads billing data from AWS, Azure, or GCP, flags idle, oversized, and suddenly expensive resources, and (optionally) asks Claude for a prioritized savings plan.

## Features

- Cost totals by provider and service
- Detects idle resources, underused resources, and cost spikes
- Estimates potential savings per finding
- Optional AI-written action plan
- Works offline with a rule-based summary if no API key is set

## Quick start

```bash
git clone https://github.com/YOUR-USERNAME/cloudcost-ai.git
cd cloudcost-ai
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
cp .env.example .env             # add your ANTHROPIC_API_KEY (optional)
```

## Usage

```bash
cloudcost report data/sample_billing.csv          # rule-based report
cloudcost report data/sample_billing.csv --ai     # adds AI advice
```

Your billing CSV needs these columns: `date, provider, service, resource_id, region, cost_usd, usage_hours, cpu_avg_pct`. See [docs/architecture.md](docs/architecture.md).

## Tests

```bash
pytest
```

## Project structure

```
src/cloudcost_ai/   application code
tests/              unit tests
data/               sample billing data
docs/               architecture notes
.github/workflows/  CI
```

## Security

Never commit `.env` or real billing exports. Both are listed in `.gitignore`.

## License

MIT. See [LICENSE](LICENSE).
# CloudCost-AI – Cloud Cost Monitoring and Prediction

CloudCost-AI is a cloud cost monitoring and prediction application designed to help users track cloud expenses, analyze spending patterns, detect unusual cost changes, and estimate future costs using Machine Learning.

## Features

- **Cost Dashboard:** View cloud spending and cost summaries.
- **Cost Management:** Add, view, and delete cost records.
- **CSV Import:** Import cloud cost records using CSV files.
- **Duplicate Detection:** Prevent duplicate records during CSV imports.
- **AI Cost Prediction:** Predict future cloud expenses using Machine Learning.
- **Anomaly Detection:** Identify unusual changes in monthly spending.
- **Cost Recommendations:** Get suggestions to optimize cloud expenses.
- **MongoDB Integration:** Store and manage cost records.

## Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Machine Learning | Python, Pandas, NumPy, Scikit-learn |
| Charts | Recharts |
| Version Control | Git, GitHub |

## Project Structure

```text
CloudCost-AI/
│
├── backend/       # Express.js backend and APIs
├── frontend/      # React dashboard
├── ml/            # Machine Learning model and scripts
├── linux/         # Linux utility scripts
└── README.md      # Project documentation
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/shivampal149923-spec/CloudCost-AI.git
cd CloudCost-AI
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Configure your MongoDB connection using a `.env` file:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 4. Machine Learning

The `ml/` directory contains the Python-based cost prediction model and training scripts.

The project uses Linear Regression to estimate future cloud costs based on historical spending data.

## Machine Learning Capabilities

- Historical cost analysis
- Future cost prediction
- Mean Absolute Error (MAE) evaluation
- Unusual spending detection

## Project Status

The dashboard, cost management, CSV import, MongoDB integration, AI prediction, anomaly detection, and recommendation features have been implemented.

**Note:** Live AWS billing integration and cloud deployment are not currently implemented. The application currently works with stored cost records and sample data.

## Future Improvements

- AWS Cost Explorer integration
- Azure and Google Cloud billing integration
- Advanced cost forecasting models
- Cloud deployment
- User authentication and role management

## Author

**Shivam Pal**  
B.Tech – Computer Science and Engineering  
Cloud Computing

GitHub: [shivampal149923-spec](https://github.com/shivampal149923-spec)

---

If you find this project useful, feel free to explore the repository and share your feedback.
