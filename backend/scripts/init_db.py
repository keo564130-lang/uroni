from backend.database import SessionLocal, engine, Base
from backend import models
from backend.utils.auth import get_password_hash

def init_db():
    db = SessionLocal()
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Check if bots exist
    bots = [
        {"username": "botfather", "name": "BotFather", "bio": "Bot to create bots"},
        {"username": "idbot", "name": "ID Bot", "bio": "Get your ID"}
    ]
    
    for bot_data in bots:
        user = db.query(models.User).filter(models.User.username == bot_data["username"]).first()
        if not user:
            print(f"Creating {bot_data['username']}...")
            user = models.User(
                username=bot_data["username"],
                email=f"{bot_data['username']}@uroni.sys",
                hashed_password=get_password_hash("sysbot_secure_password"),
                is_active=True,
                is_verified=True,
                bio=bot_data["bio"]
            )
            db.add(user)
            
    db.commit()
    print("Database initialized with System Bots.")
    db.close()

if __name__ == "__main__":
    init_db()
