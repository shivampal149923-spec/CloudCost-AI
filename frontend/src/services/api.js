
import axios from "axios";

const API = axios.create({
  baseURL: "https://cloudcost-ai-1.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getCosts = async () => {
  const response = await API.get("/costs");
  return response.data;
};

export const getCostSummary = async () => {
  const response = await API.get("/costs/summary");
  return response.data;
};

export const addCost = async (costData) => {
  const response = await API.post("/costs", costData);
  return response.data;
};


export const getMonthlyCosts = async () => {
  const response = await API.get("/costs/monthly-by-service");
  return response.data;
};


// Update an existing cost
export const updateCost = async (id, costData) => {
  const response = await API.put(`/costs/${id}`, costData);
  return response.data;
};

// Delete an existing cost
export const deleteCost = async (id) => {
  const response = await API.delete(`/costs/${id}`);
  return response.data;
};
export const getAIPrediction = async () => {
  const response = await API.get("/costs/predict");
  return response.data;
};
export default API;
export const importCostsCSV = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/costs/import-csv", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};