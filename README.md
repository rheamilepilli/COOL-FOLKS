# cool folks.

**Everyday essentials. Unapologetically different.**

An AI-powered fashion e-commerce platform designed to combine online shopping with intelligent personal styling.

## About the Project

cool folks. is a full-stack fashion e-commerce project built to explore how artificial intelligence can improve the online fashion experience.

The long-term vision is to create a platform where users can shop for fashion while receiving personalised outfit recommendations based on clothes they already own.

## Features

### E-commerce
- Product catalogue and product management
- Shopping cart
- Checkout and order management
- Admin functionality

### Digital Wardrobe
- Upload and manage clothing images
- Organise clothing by category
- Search and filter wardrobe items

### AI Clothing Analysis
- Integrated Google Gemini API
- Automatic clothing image analysis
- Detection of clothing name, category, colour, pattern and style
- FastAPI endpoint for AI-powered image analysis

### Future Development
- AI Personal Stylist
- Outfit generation using the user's existing wardrobe
- AI visual product search
- Personalised fashion recommendations

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| AI | Google Gemini API |
| API Testing | FastAPI Swagger UI |

## Project Structure

```text
Cool-Folks/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   └── coolfolks.db (local database)
│
├── admin.html
├── admin.js
├── index.html
├── script.js
├── style.css
├── checkout.html
├── checkout.js
├── wardrobe.html
├── wardrobe.js
├── wardrobe.css
├── ai_stylist.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Cool-Folks
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the environment

Windows:

```powershell
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_api_key_here
```

Never commit your actual API key.

### 6. Start the backend

```bash
cd backend
uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

Open `index.html` using VS Code Live Server to explore the frontend.

## Project Status

Currently under active development. The core e-commerce functionality, digital wardrobe and Gemini-powered clothing image analysis are being developed and tested.

## Author

Developed as a personal full-stack development project.