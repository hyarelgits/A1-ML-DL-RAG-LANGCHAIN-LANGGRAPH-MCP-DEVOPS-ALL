CUSTOMER VALUE PREDICTOR - JAVA + PYTHON MICROSERVICES - FULL PROJECT
========================================================================================
Frontend: React JS + CSS - Backend: Java Spring Boot (Main) + Python FastAPI (ML Service)
ML: Python Advanced - XGBoost + LightGBM + CatBoost + Optuna + SHAP + MLflow
RAG: ChromaDB + 10 Files + LangChain + LangGraph + MCP
Database: PostgreSQL
Author: Hyarel Sonawane - Way 2 Microservices
Run On: Ubuntu VM

========================================================================================
PART 0 - ARCHITECTURE - WAY 2 - MICROSERVICES - SHOW THIS TO PARTICIPANTS
========================================================================================
Full Flow - Way 2:

  React JS + CSS (Port 3000) - Frontend - User types, clicks Predict, Asks RAG
    |
    | Calls Java First - Main Backend
    v
  Java Spring Boot (Port 8080) - Main Backend - Login, Customers, History, Save, Security
    |
    | Java calls Python internally for ML + RAG only
    v
  Python FastAPI (Port 8000) - ML Service - XGBoost Predict + RAG + LangChain + LangGraph + MCP
    |
    v
  PostgreSQL (Port 5432) - Database - Both Java + Python connect to SAME DB
    Tables: customers, predictions, rag_logs

Why Way 2 Is Best:
  Java = Enterprise Backend - Secure, Many Users, Login, JWT, Company Standard - Infosys, Barclays use Java
  Python = AI Brain - XGBoost, RAG, LangChain, LangGraph - Best in Python, Hard in Java
  React + CSS = Frontend - React for logic, CSS for look
  If you show only Python, interviewer says Good AI but no Java. If you show only Java, interviewer says Good Java but no AI.
  If you show Java + Python + React + CSS + PostgreSQL + XGBoost + RAG - Interviewer says Full Solution Architect Project.

Ports - Very Important - No Clash:
  React = 3000
  Java Spring Boot = 8080
  Python FastAPI ML = 8000
  PostgreSQL = 5432
  ChromaDB = Local folder ./chroma_db - No port, file based

What Each Service Does:
  Java (8080):
    - GET /api/customers - Get 20 customers from PostgreSQL
    - GET /api/history - Get prediction history from PostgreSQL
    - POST /api/predict - Takes input, calls Python ML /ml-predict, saves to PostgreSQL, returns to React
    - POST /api/rag-ask - Takes question, calls Python RAG /ml-rag-ask, saves to rag_logs, returns to React
    - GET /api/mcp-tools - Returns MCP tools list - From Python or hardcoded in Java
    - Login / Security - Spring Security + JWT - For real project
  Python (8000):
    - GET /ml-predict - XGBoost Predict - Called ONLY by Java, not by React directly - Microservices rule: React -> Java -> Python
    - GET /ml-rag-ask - RAG via LangGraph + LangChain + ChromaDB - Called ONLY by Java
    - GET /ml-mcp-tools - MCP tools list
  React (3000):
    - Calls ONLY Java (8080), NEVER calls Python directly - This is Microservices clean architecture
    - Shows Form + Predict Result + RAG Answer + MCP Tools + 2 Tables + Graph + CSS styling

========================================================================================
PART 1 - PREREQUISITES - UBUNTU VM - JAVA + PYTHON + NODE + POSTGRESQL
========================================================================================

# INFORMATION SECURITY INCIDENT PROJECT - ALL STEPS
# From Step 0 to Step 11 - Complete Guide
# Language: Simple English + # Comments For Every Line
# Project: Supervised + Unsupervised + Deep Learning + K-Means
# + SQLite + FastAPI + React + RAG + ChromaDB + LangChain
# + LangGraph + MCP + Docker + Kubernetes + Helm + Argo CD
# + Prometheus + Grafana + Jenkins + Python Pipeline + Auth
