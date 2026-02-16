from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models, database, schemas
from ..routers.auth import get_db, oauth2_scheme, get_current_user
import uuid

router = APIRouter(
    prefix="/bots",
    tags=["bots"]
)

# --- Management Endpoints ---

@router.post("/", response_model=schemas.Bot)
def create_bot(name: str, username: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if db.query(models.Bot).filter(models.Bot.username == username).first():
        raise HTTPException(status_code=400, detail="Bot username already taken")
    
    # 1. Create User for Bot
    bot_user = models.User(
        username=username,
        email=f"{username}@bot.uroni",
        hashed_password="BOT_NO_PASSWORD",
        is_active=True,
        is_verified=True,
        bio=f"Bot created by {current_user.username}"
    )
    db.add(bot_user)
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        # If user already exists but not as bot?
        if db.query(models.User).filter(models.User.username == username).first():
             raise HTTPException(status_code=400, detail="Username already taken by a user")
        raise e
    
    # 2. Create Bot entry
    token = str(uuid.uuid4()).replace("-", "")
    new_bot = models.Bot(
        token=token,
        name=name,
        username=username,
        owner_id=current_user.id
    )
    db.add(new_bot)
    db.commit()
    db.refresh(new_bot)
    return new_bot

# --- Bot API Endpoints ---

def get_bot_by_token(token: str, db: Session):
    bot = db.query(models.Bot).filter(models.Bot.token == token).first()
    if not bot:
        # For simplicity, also try to find 'BotFather' logic if we have special tokens
        raise HTTPException(status_code=401, detail="Unauthorized: Invalid Token")
    return bot

@router.get("/getMe")
def get_me(token: str = Header(..., alias="X-Bot-Token"), db: Session = Depends(get_db)):
    bot = get_bot_by_token(token, db)
    return {"id": bot.id, "username": bot.username, "name": bot.name}

@router.post("/sendMessage")
def send_message(chat_id: int, text: str, token: str = Header(..., alias="X-Bot-Token"), db: Session = Depends(get_db)):
    bot = get_bot_by_token(token, db)
    bot_user = db.query(models.User).filter(models.User.username == bot.username).first()
    if not bot_user:
        raise HTTPException(status_code=500, detail="Bot user entity missing")
    
    new_msg = models.Message(
        content=text,
        chat_id=chat_id,
        sender_id=bot_user.id,
        type="text"
    )
    db.add(new_msg)
    db.commit()
    return {"result": "ok", "message_id": new_msg.id}
    
@router.get("/getUpdates")
def get_updates(token: str = Header(..., alias="X-Bot-Token"), db: Session = Depends(get_db)):
    # Mock
    return {"result": []}
