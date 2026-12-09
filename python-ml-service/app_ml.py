# app_ml.py - Python ML Service - Port 8000 - Called ONLY by Java (8080), NOT by React directly - Microservices rule: React -> Java -> Python
# Purpose:
# XGBoost = Predict High Value / Spend
# ChromaDB = RAG - Store 10 files as vectors
# LangChain = Chain: Question -> Retrieve -> Answer - Connects LLM + ChromaDB + Tools
# LangGraph = Graph: Retrieve -> Check -> Answer OR Re-Retrieve -> Save - Loop + Decision - LangChain is straight, LangGraph is graph with loop
# MCP = Model Context Protocol - Standard for AI tools - Tools: get_prediction, search_docs, get_customer_history
from fastapi import FastAPI # FastAPI - API
from fastapi.middleware.cors import CORSMiddleware # CORS - Allow Java to call Python - Java on 8080, Python on 8000 - Different ports, need CORS
from pydantic import BaseModel # Pydantic - Validation
import pandas as pd # pandas - DataFrame
import joblib # joblib - Load XGBoost fast
import psycopg2 # psycopg2 - Connect PostgreSQL - For MCP tool get_customer_history
from psycopg2.extras import RealDictCursor # RealDictCursor - Rows as dict
from chromadb import PersistentClient # PersistentClient - Connect ChromaDB
from sentence_transformers import SentenceTransformer # SentenceTransformer - Question to vector
from langchain_core.prompts import ChatPromptTemplate # ChatPromptTemplate - LangChain - Prompt template
from langgraph.graph import StateGraph, END # StateGraph - LangGraph - Build graph
from typing import TypedDict, List # TypedDict - LangGraph state
app = FastAPI() # app = FastAPI object - Python ML Service
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]) # CORS - Allow Java
# --- LOAD ADVANCED MODELS ---
xgb_model = joblib.load("xgb_model.pkl") # load XGBoost
preprocess = joblib.load("preprocess.pkl") # load preprocess Pipeline
xgb_reg = joblib.load("xgb_reg.pkl") # load XGBoost Regressor
embed_model = SentenceTransformer("all-MiniLM-L6-v2") # load embedding model - Same as rag_setup.py
chroma_client = PersistentClient(path="./chroma_db") # connect ChromaDB
collection = chroma_client.get_collection(name="customer_docs") # get collection - 10 files
# --- HELPER - GET POSTGRESQL ---
def get_db(): # get_db function
    return psycopg2.connect(host="localhost", dbname="customer_db", user="postgres", password="postgres123") # connect - Same password
# --- MCP TOOLS - Model Context Protocol - Standard Tools ---
def mcp_tool_get_customer_history(age: int): # MCP Tool 1 - Get history from PostgreSQL
    conn = get_db() # connect
    cur = conn.cursor(cursor_factory=RealDictCursor) # cursor dict
    cur.execute("SELECT * FROM predictions WHERE age = %s ORDER BY id DESC LIMIT 5", (age,)) # SELECT last 5
    rows = cur.fetchall() # get rows
    cur.close() # close
    conn.close() # close
    return rows # return history
def mcp_tool_search_docs(question: str): # MCP Tool 2 - Search RAG docs
    q_vec = embed_model.encode(question).tolist() # encode question to vector
    res = collection.query(query_embeddings=[q_vec], n_results=2) # query ChromaDB - Top 2 files
    return res["documents"][0] # return 2 docs
def mcp_tool_get_prediction(age: int, monthly_spend: int, visits: int, tenure_months: int): # MCP Tool 3 - Get XGBoost prediction
    data = pd.DataFrame([[age, monthly_spend, visits, tenure_months]], columns=["age", "monthly_spend", "visits", "tenure_months"]) # DataFrame
    data_p = preprocess.transform(data) # preprocess - Pipeline
    pred = xgb_model.predict(data_p)[0] # XGBoost predict 0 or 1
    return int(pred) # return 1 or 0
# --- LANGCHAIN - PROMPT TEMPLATE ---
rag_prompt = ChatPromptTemplate.from_template("You are a customer expert. Use these customer docs to answer. Docs: {docs}. Question: {question}. Answer in simple English, give recommendation + reason. If docs do not have answer, say I do not know from docs.") # LangChain prompt - {docs} and {question} will be filled
# --- LANGGRAPH - AGENT FLOW - Graph With Loop ---
class GraphState(TypedDict): # GraphState - Data passed between nodes
    question: str # question
    docs: List[str] # docs
    answer: str # answer
    confidence: float # confidence 0 to 1
def node_retrieve(state: GraphState): # Node 1 - Retrieve - Get docs via MCP tool
    docs = mcp_tool_search_docs(state["question"]) # call MCP tool search_docs
    return {"docs": docs} # return docs
def node_check(state: GraphState): # Node 2 - Check - Is docs enough?
    if len(state["docs"]) > 0: # if docs found
        return {"confidence": 0.9} # confidence high
    else: # else no docs
        return {"confidence": 0.1} # confidence low
def node_answer(state: GraphState): # Node 3 - Answer - Build answer from docs using LangChain prompt
    prompt_text = rag_prompt.format(docs="\n".join(state["docs"]), question=state["question"]) # format = fill {docs} and {question} - LangChain usage
    answer = f"Based on customer docs (LangChain + LangGraph):\n" + "\n---\n".join(state["docs"]) + f"\n\nQuestion was: {state['question']}\nRecommendation: Use above docs to offer plan. Confidence: {state['confidence']}" # build answer from docs - For demo without LLM key - If you have Ollama / OpenAI, replace with llm.invoke(prompt_text)
    return {"answer": answer} # return answer
def node_save(state: GraphState): # Node 4 - Save - Save RAG Q&A to PostgreSQL rag_logs
    conn = get_db() # connect
    cur = conn.cursor() # cursor
    cur.execute("INSERT INTO rag_logs (question, answer, sources) VALUES (%s, %s, %s)", (state["question"], state["answer"], ", ".join(state["docs"])[:500])) # INSERT - Save
    conn.commit() # commit
    cur.close() # close
    conn.close() # close
    return {} # return empty
graph = StateGraph(GraphState) # StateGraph - Graph with state
graph.add_node("retrieve", node_retrieve) # add node retrieve
graph.add_node("check", node_check) # add node check
graph.add_node("answer", node_answer) # add node answer
graph.add_node("save", node_save) # add node save
graph.set_entry_point("retrieve") # start at retrieve
graph.add_edge("retrieve", "check") # retrieve -> check
graph.add_conditional_edges("check", lambda s: "answer" if s["confidence"] > 0.5 else "retrieve", {"answer": "answer", "retrieve": "retrieve"}) # conditional - If confidence > 0.5 go to answer, else loop back to retrieve - LangGraph power - Loop
graph.add_edge("answer", "save") # answer -> save
graph.add_edge("save", END) # save -> END
rag_graph = graph.compile() # compile graph
# --- API 1 - HOME - Python ML Service ---
@app.get("/") # GET /
def home(): # function
    return {"message": "Python ML Service running - XGBoost + RAG + LangChain + LangGraph + MCP - Port 8000 - Called by Java only"} # return
# --- API 2 - ML PREDICT - Called ONLY by Java ---
@app.get("/ml-predict") # GET /ml-predict?age=35&monthly_spend=2500&visits=8&tenure_months=18 - Java will call this, NOT React
def ml_predict(age: int, monthly_spend: int, visits: int, tenure_months: int): # inputs
    pred = mcp_tool_get_prediction(age, monthly_spend, visits, tenure_months) # call MCP tool - XGBoost
    data2 = pd.DataFrame([[age, visits, tenure_months]], columns=["age", "visits", "tenure_months"]) # DataFrame for Regressor
    predicted_spend = xgb_reg.predict(data2)[0] # XGBoost Regressor predict spend
    importance = xgb_model.feature_importances_ # feature importance - SHAP
    top_idx = int(importance.argmax()) # index of max importance
    top_col = ["age", "monthly_spend", "visits", "tenure_months"][top_idx] # top column name
    if pred == 1: # if High Value
        label = "High Value Customer" # label
        reason = f"High spend + High visits + Long tenure = Hidden pattern. SHAP: Top factor is {top_col} - XGBoost says {top_col} pushed prediction to High Value." # reason with SHAP
    else: # else Normal
        label = "Normal Customer" # label
        reason = f"Low spend + Low visits + Short tenure = Normal pattern. SHAP: Top factor is {top_col}." # reason
    return {"high_value": int(pred), "label": label, "predicted_spend": round(float(predicted_spend), 2), "reason": reason, "model_used": "xgboost", "top_factor": top_col} # return - Java will save this to PostgreSQL and return to React
# --- API 3 - ML RAG ASK - Called ONLY by Java ---
@app.get("/ml-rag-ask") # GET /ml-rag-ask?question=... - Java will call this
def ml_rag_ask(question: str): # question from Java (originally from React -> Java -> Python)
    result = rag_graph.invoke({"question": question, "docs": [], "answer": "", "confidence": 0.0}) # invoke LangGraph - Retrieve -> Check -> Answer -> Save
    return {"question": question, "answer": result["answer"], "sources": result["docs"], "confidence": result["confidence"], "via": "LangGraph + LangChain + ChromaDB + MCP"} # return - Java will return this to React
# --- API 4 - ML MCP TOOLS - Called by Java / React via Java ---
@app.get("/ml-mcp-tools") # GET /ml-mcp-tools
def ml_mcp_tools(): # function
    return {"mcp_tools": [{"name": "get_customer_history", "purpose": "Get last 5 predictions for age from PostgreSQL"}, {"name": "search_docs", "purpose": "Search 10 customer files in ChromaDB by meaning"}, {"name": "get_prediction", "purpose": "Get XGBoost prediction 1 or 0"}]} # return MCP tools list
