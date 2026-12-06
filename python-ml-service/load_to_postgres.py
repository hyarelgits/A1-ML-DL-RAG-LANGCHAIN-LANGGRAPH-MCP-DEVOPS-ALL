# load_to_postgres.py - Load CSV into PostgreSQL - Run once
import pandas as pd # pandas - read CSV
import psycopg2 # psycopg2 - connect PostgreSQL
df = pd.read_csv("customers.csv") # read CSV
print("CSV loaded, rows:", len(df)) # Expected: 20
conn = psycopg2.connect(host="localhost", dbname="customer_db", user="postgres", password="postgres123") # connect - Same password
cur = conn.cursor() # cursor
for index, row in df.iterrows(): # loop 20 rows
    cur.execute("INSERT INTO customers (age, monthly_spend, visits, tenure_months, high_value) VALUES (%s, %s, %s, %s, %s)", (int(row["age"]), int(row["monthly_spend"]), int(row["visits"]), int(row["tenure_months"]), int(row["high_value"]))) # INSERT
conn.commit() # commit - save
print("20 customers inserted") # done
cur.close() # close
conn.close() # close
