from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Dict
from .. import models, database, schemas
from ..routers.auth import get_db, oauth2_scheme, get_current_user
from ..utils import auth
from jose import jwt
import json
from datetime import datetime

router = APIRouter(
    prefix="/chats",
    tags=["chats"]
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, chat_id: int):
        await websocket.accept()
        if chat_id not in self.active_connections:
            self.active_connections[chat_id] = []
        self.active_connections[chat_id].append(websocket)

    def disconnect(self, websocket: WebSocket, chat_id: int):
        if chat_id in self.active_connections:
            if websocket in self.active_connections[chat_id]:
                self.active_connections[chat_id].remove(websocket)

    async def broadcast(self, message: dict, chat_id: int):
        if chat_id in self.active_connections:
            for connection in self.active_connections[chat_id]:
                await connection.send_json(message)

manager = ConnectionManager()

@router.post("/", response_model=schemas.Chat)
def create_private_chat_endpoint(username: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Simple check if chat exists (skipping for MVP speed)
    
    new_chat = models.Chat(type="private", name=f"Chat with {user.username}")
    db.add(new_chat)
    db.commit()
    
    # Add participants
    assoc1 = {"user_id": current_user.id, "chat_id": new_chat.id}
    assoc2 = {"user_id": user.id, "chat_id": new_chat.id}
    db.execute(models.chat_participants.insert().values([assoc1, assoc2]))
    db.commit()
    
    db.refresh(new_chat)
    return new_chat

@router.get("/", response_model=List[schemas.Chat])
def get_chats_endpoint(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return current_user.chats

@router.get("/{chat_id}/messages", response_model=List[schemas.Message])
def get_messages_endpoint(chat_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    chat = db.query(models.Chat).filter(models.Chat.id == chat_id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    messages = db.query(models.Message).filter(models.Message.chat_id == chat_id).order_by(models.Message.created_at.asc()).all()
    return messages

@router.websocket("/{chat_id}/ws")
async def websocket_endpoint(websocket: WebSocket, chat_id: int, token: str, db: Session = Depends(get_db)):
    # Authenticate via token
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
    except:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await manager.connect(websocket, chat_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Save to DB
            new_msg = models.Message(
                content=data,
                chat_id=chat_id,
                sender_id=user.id,
                type="text"
            )
            db.add(new_msg)
            # Commit might block event loop but for MVP it's okay
            db.commit()
            db.refresh(new_msg)
            
            msg_data = {
                "id": new_msg.id,
                "content": new_msg.content,
                "sender_id": user.id,
                "created_at": new_msg.created_at.isoformat(),
                "type": "text",
                "chat_id": chat_id
            }
            await manager.broadcast(msg_data, chat_id)

            # Check for System Bot Response
            from ..services.system_bots import system_bot_service
            bot_resp = system_bot_service.process_message(db, new_msg, chat_id)
            if bot_resp:
                bot_msg_data = {
                    "id": bot_resp.id,
                    "content": bot_resp.content,
                    "sender_id": bot_resp.sender_id,
                    "created_at": bot_resp.created_at.isoformat(),
                    "type": "text",
                    "chat_id": chat_id
                }
                await manager.broadcast(bot_msg_data, chat_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, chat_id)
