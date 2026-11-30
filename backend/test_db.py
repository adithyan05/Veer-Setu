
from app.database.connection import engine

try:
    with engine.connect() as connection:
        print("Database connection successful!")
        print("Connected to Veer Setu PostgreSQL database.")
except Exception as error:
    print("Database connection failed:")
    print(error)
