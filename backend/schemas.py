from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    class Config:
        orm_mode = True

class PostBase(BaseModel):
    content: Optional[str] = None
    image_url: Optional[str] = None

class PostCreate(PostBase):
    pass

class CommentBase(BaseModel):
    content: str
    
class CommentCreate(CommentBase):
    pass

class Comment(CommentBase):
    id: int
    user_id: int
    post_id: int
    created_at: datetime
    author: User
    
    class Config:
        orm_mode = True

class Post(PostBase):
    id: int
    owner_id: int
    created_at: datetime
    owner: User
    comments: List[Comment] = []
    likes_count: int = 0
    
    class Config:
        orm_mode = True

class Message(BaseModel):
    id: int
    content: Optional[str]
    type: str
    media_url: Optional[str] = None
    created_at: datetime
    sender_id: int
    chat_id: int
    
    class Config:
        orm_mode = True

class Chat(BaseModel):
    id: int
    name: Optional[str] = None
    type: str
    created_at: datetime
    participants: List[User] = []
    
    class Config:
        orm_mode = True

class Bot(BaseModel):
    id: int
    name: str
    username: str
    token: str
    owner_id: int
    created_at: datetime
    
    class Config:
        orm_mode = True
