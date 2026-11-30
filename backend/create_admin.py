
import getpass

from sqlalchemy.orm import Session
from passlib.context import CryptContext

from app.database.connection import SessionLocal
from app.models.admin import Admin

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

ADMIN_NAME = "Adithyan S Pillai"
ADMIN_EMAIL = "adithyanspillai2@gmail.com"


def create_admin():
    db: Session = SessionLocal()

    try:
        existing_admin = db.query(Admin).filter(
            Admin.email == ADMIN_EMAIL
        ).first()

        if existing_admin:
            print("Admin account already exists.")
            return

        password = getpass.getpass("Enter admin password: ")
        confirm_password = getpass.getpass("Confirm admin password: ")

        if len(password) < 12:
            print("Password must contain at least 12 characters.")
            return

        if password != confirm_password:
            print("Passwords do not match.")
            return

        admin = Admin(
            full_name=ADMIN_NAME,
            email=ADMIN_EMAIL,
            password_hash=pwd_context.hash(password)
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully!")
        print("Name:", ADMIN_NAME)
        print("Email:", ADMIN_EMAIL)

    except Exception as error:
        db.rollback()
        print("Admin creation failed:", error)

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
