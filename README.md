# Lung Disease Detection – Cough Analyzer

An AI-powered cough analysis application designed to explore lung disease screening through audio-based machine learning. The project combines deep learning with a mobile application and FastAPI backend to provide an accessible interface for cough analysis.

## Overview

Cough Analyzer uses a trained deep learning model to analyze cough audio and identify patterns associated with potential respiratory conditions.

The project brings together machine learning, backend API development, and mobile application development to create an end-to-end AI-powered screening prototype.

## Features

- **AI-powered cough analysis:** Uses a trained TensorFlow/Keras model to analyze cough-related audio input.
- **Deep Learning:** Leverages a custom-trained neural network for respiratory sound classification.
- **FastAPI Backend:** Provides the backend infrastructure for model integration and inference.
- **Mobile Application:** Built with React Native and Expo for a mobile-first user experience.
- **Model Evaluation:** Evaluated using accuracy, precision, and recall metrics.

## Tech Stack

| Component | Technologies |
|---|---|
| Machine Learning | TensorFlow, Keras, Python |
| Backend | FastAPI, Python |
| Frontend | React Native, Expo |
| Model Format | Keras (.keras) |
| Development | Git, GitHub |

## Model Performance

The trained model achieved the following results during evaluation:

| Metric | Score |
|---|---:|
| Accuracy | 87.86% |
| Precision | 89.28% |
| Recall | 87.36% |

These metrics represent the model's evaluation results and should not be interpreted as clinical diagnostic performance.

## Project Structure

```text
Lung-Disease-Detection/
│
├── Backend/
│   ├── best_pulmosense_model.keras
│   └── ...
│
├── Frontend/
│   └── cough-analyzer-app/
│       └── ...
│
└── .gitignore
```

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- Expo CLI / Expo development environment
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AafreenShaikh28/Lung-Disease-Detection.git

cd Lung-Disease-Detection
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Install the backend dependencies using the project's requirements file:

```bash
pip install -r requirements.txt
```

Ensure the trained model file `best_pulmosense_model.keras` is available in the expected model directory.

Start the FastAPI server using the project's entry point:

```bash
uvicorn main:app --reload
```

### 3. Frontend Setup

Navigate to the mobile application:

```bash
cd Frontend/cough-analyzer-app
```

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start
```

Follow the Expo CLI instructions to launch the application on a compatible device or emulator.

*Note: Adjust the backend entry point, model path, and frontend API base URL according to your local configuration.*

## Project Goals

- Explore audio-based machine learning for respiratory health applications.
- Build an end-to-end pipeline integrating deep learning with mobile technology.
- Evaluate classification performance using standard machine learning metrics.
- Develop an accessible interface for AI-assisted cough analysis.

## Disclaimer

This project is an educational and experimental AI application. It is not a clinically validated diagnostic tool and should not replace professional medical evaluation.

## Future Improvements

- Expand training data to improve model generalization.
- Explore more advanced audio feature extraction techniques.
- Improve robustness across different recording environments.
- Enhance model interpretability and evaluation.
- Extend support for additional respiratory conditions.

## Author

**Aafreen Shaikh**

[GitHub](https://github.com/AafreenShaikh28)
