# TechPrep - AI-Powered Technical Interview Preparation Platform

A full-stack web application for technical interview preparation powered by AI.

## Features

### Basic Features
- **Comprehensive Question Bank**
- **Advanced Filtering and Search**
- **Administrator Management Console**

### AI-powered Features
- **Intelligent Conversational AI Coach**
- **AI-Powered Question Analysis**
- **Dynamic Follow-Up Question Generator**
- **AI Resume Analyzer**
- **Multi-Conversation Management**

## Tech Stack

### Backend
- **Java 17** + **Spring Boot 2.7.2**
- **MySQL 8.0** database
- **MyBatis-Plus** ORM
- **Google Gemini AI** integration
- **Apache PDFBox** for PDF processing

### Frontend
- **React 19** + **TypeScript**
- **Vite** build tool
- **Ant Design 5.26.5** UI library
- **Redux Toolkit** state management
- **Axios** HTTP client

## Project Structure

```
techprep-capstone/
├── techprep-backend/          # Spring Boot API
│   ├── src/main/java/         # Java source code
│   ├── src/main/resources/    # Configuration files
│   ├── sql/                  # Database scripts
│   └── pom.xml               # Maven dependencies
├── techprep-frontend/         # React application
│   ├── src/                  # React source code
│   ├── public/               # Static assets
│   └── package.json          # NPM dependencies
└── README.md                 # This file
```

## Local Development Setup

### Prerequisites
- **Java 17+**
- **Node.js 18+**
- **MySQL 8.0**
- **Maven 3.6+**
- **Gemini API Key** (from Google AI Studio)

### Database Setup
1. **Start MySQL service** and create database:
```bash
# Run the database initialization script
mysql -u root -p < techprep-backend/sql/create_table.sql
```

2. **Configure database credentials** in `techprep-backend/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    username: your_db_username  # e.g., root
    password: your_db_password  # e.g., root
```

### Backend Setup
1. **Configure Gemini API Key** (get from [Google AI Studio](https://aistudio.google.com/app/api-keys)):
   ```bash
   # Linux/macOS
   export GEMINI_API_KEY=your_gemini_api_key

   # Windows
   set GEMINI_API_KEY=your_gemini_api_key
   ```

2. **Run the application**:
```bash
cd techprep-backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8101`

### Frontend Setup
```bash
cd techprep-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## API Documentation

**Swagger UI**: `http://localhost:8101/api/doc.html`

## License

This project is for educational purposes only.