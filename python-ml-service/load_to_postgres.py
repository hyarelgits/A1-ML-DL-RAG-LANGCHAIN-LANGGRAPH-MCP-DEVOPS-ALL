import pandas as pd
import psycopg2

# Read CSV file - customers.csv must be in same folder as this file
df = pd.read_csv("customers.csv")
print("CSV loaded, rows:", len(df))

# Connect to PostgreSQL - host localhost, database customer_db, user postgres, password postgres123
conn = psycopg2.connect(host="localhost", dbname="customer_db", user="postgres", password="postgres123")
cur = conn.cursor()

# CREATE TABLE - This line was missing before, this fixes UndefinedTable error
# IF NOT EXISTS = If table already exists, do not make again, no error
cur.execute("""
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    age INT,
    monthly_spend INT,
    visits INT,
    tenure_months INT,
    high_value INT
);
""")
conn.commit()
print("Table customers is ready")

# Loop through 20 rows in CSV, one by one
for index, row in df.iterrows():
    # INSERT - Put one row into customers table, %s are placeholders for values
    cur.execute(
        "INSERT INTO customers (age, monthly_spend, visits, tenure_months, high_value) VALUES (%s, %s, %s, %s, %s)",
        (int(row["age"]), int(row["monthly_spend"]), int(row["visits"]), int(row["tenure_months"]), int(row["high_value"]))
    )

# Save all inserts to database
conn.commit()
print("20 customers inserted")

# Close cursor and connection
cur.close()
conn.close()
print("Done - File closed successfully")
