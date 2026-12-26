
import sys
import json
import os
import joblib
import numpy as np

from pathlib import Path
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error


def predict_cloud_cost():
    # Receive monthly cost data from Node.js
    data = json.load(sys.stdin)

    if len(data) < 3:
        raise ValueError("At least 3 months of cost data are required.")

    # Sort records chronologically
    data = sorted(
        data,
        key=lambda item: (item["year"], item["monthNumber"])
    )

    # Extract monthly spending
    costs = np.array(
        [float(item["cost"]) for item in data]
    )

    # Create sequential month numbers
    months = np.arange(1, len(costs) + 1).reshape(-1, 1)

    # Train Linear Regression model
    model = LinearRegression()
    model.fit(months, costs)

    # Evaluate training error
    predictions = model.predict(months)
    mae = mean_absolute_error(costs, predictions)

    # Predict next month
    next_month = np.array([[len(costs) + 1]])
    forecast = float(model.predict(next_month)[0])

    # Save trained model
    model_dir = Path(__file__).parent / "models"
    model_dir.mkdir(exist_ok=True)

    model_path = model_dir / "cloud_cost_model.pkl"
    joblib.dump(model, model_path)

    # Return results to Node.js
    result = {
        "success": True,
        "model": "Linear Regression",
        "trainingRecords": len(costs),
        "predictedCost": round(forecast, 2),
        "meanAbsoluteError": round(float(mae), 2)
    }

    print(json.dumps(result))


if __name__ == "__main__":
    try:
        predict_cloud_cost()
    except Exception as error:
        print(json.dumps({
            "success": False,
            "error": str(error)
        }))
        sys.exit(1)
