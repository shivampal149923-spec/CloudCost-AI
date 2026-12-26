
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
import joblib
import os

# Historical monthly cloud spending data (USD)
months = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).reshape(-1, 1)

costs = np.array([
    100, 120, 115, 140,
    150, 165, 170, 190,
    200, 220, 230, 250
])

# Create and train the ML model
model = LinearRegression()
model.fit(months, costs)

# Evaluate the model on historical data
predictions = model.predict(months)
mae = mean_absolute_error(costs, predictions)

# Predict cloud spending for next month
next_month = np.array([[13]])
next_prediction = model.predict(next_month)[0]

# Create model storage directory
os.makedirs("ml/models", exist_ok=True)

# Save trained model
joblib.dump(model, "ml/models/cloud_cost_model.pkl")

print("CloudCost AI - ML Model Training Complete!")
print("-------------------------------------------")
print("Training records:", len(costs))
print("Model:", "Linear Regression")
print("Mean Absolute Error:", round(mae, 2))
print("Predicted next month cost: $", round(next_prediction, 2))
print("Model saved successfully!")
