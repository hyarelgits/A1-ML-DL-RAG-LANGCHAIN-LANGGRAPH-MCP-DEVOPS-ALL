CUSTOMER VALUE PREDICTOR - JAVA + PYTHON MICROSERVICES PROJECT
Project Overview

Customer Value Predictor is a complete end-to-end Artificial Intelligence and Machine Learning project designed to demonstrate a modern enterprise-grade microservices architecture. The project combines a React frontend, Java Spring Boot backend, Python FastAPI machine learning service, PostgreSQL database, Retrieval-Augmented Generation (RAG) system, LangGraph workflows, MCP integration, and advanced machine learning models into a single application.

The primary objective of the project is to analyze customer behavior, predict customer value, estimate future spending patterns, and provide intelligent recommendations using both traditional machine learning and Generative AI techniques. The application simulates a real-world business scenario where customer information is collected, processed, analyzed, and presented through a user-friendly web interface.


System Architecture

The application follows a microservices architecture where each service has a specific responsibility. The React frontend is responsible for user interaction and data visualization. The Java Spring Boot service acts as the main backend and API gateway. The Python FastAPI service handles machine learning predictions, RAG operations, LangGraph workflows, and MCP tools. PostgreSQL serves as the central database for storing customer data, prediction history, and application information.

The communication flow is as follows:


React Frontend
      |
      v
Java Spring Boot Backend
      |
      +----- PostgreSQL Database
      |
      +----- Python FastAPI ML Service
                    |
                    +----- Machine Learning Models
                    |
                    +----- RAG System
                    |
                    +----- LangGraph Workflow
                    |
                    +----- MCP Tools
