# rag_setup.py - Build RAG Vector DB from 10 Customer Files - Run once
# RAG = Retrieval Augmented Generation - Search files by meaning, not keyword
import os # os - list files
from chromadb import PersistentClient # PersistentClient - ChromaDB - Saves on disk
from sentence_transformers import SentenceTransformer # SentenceTransformer - Text to vector
embed_model = SentenceTransformer("all-MiniLM-L6-v2") # embedding model - Converts text to vector
client = PersistentClient(path="./chroma_db") # ChromaDB in ./chroma_db folder - Persistent = stays after restart
collection = client.get_or_create_collection(name="customer_docs") # collection = Table in ChromaDB
files = sorted(os.listdir("rag_docs")) # list 10 files
print("Found files:", files) # print 10 files
for i, fname in enumerate(files): # loop files
    fpath = os.path.join("rag_docs", fname) # join path
    with open(fpath, "r") as f: # open file
        text = f.read() # read text
    vec = embed_model.encode(text).tolist() # encode text to vector
    collection.add(documents=[text], embeddings=[vec], ids=[f"doc_{i}"]) # add to ChromaDB
    print(f"Added: {fname} - ID: doc_{i}") # print added
print("RAG Setup Done - 10 files in ChromaDB") # done
