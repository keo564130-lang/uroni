from sqlalchemy.orm import Session
from .. import models
import uuid

class SystemBotService:
    def __init__(self):
        self.botfather_id = None
        self.idbot_id = None
        # Simple in-memory state for BotFather: {user_id: "state"}
        # States: None, WAITING_NAME, WAITING_USERNAME
        self.states = {}
        self.temp_data = {}

    def get_bot_ids(self, db: Session):
        if not self.botfather_id:
            user = db.query(models.User).filter(models.User.username == "botfather").first()
            if user: self.botfather_id = user.id
            
        if not self.idbot_id:
            user = db.query(models.User).filter(models.User.username == "idbot").first()
            if user: self.idbot_id = user.id

    def process_message(self, db: Session, message: models.Message, chat_id: int):
        self.get_bot_ids(db)
        
        # Check if message is in a private chat with a bot
        chat = db.query(models.Chat).filter(models.Chat.id == chat_id).first()
        if chat.type != "private":
            return None

        # Find the other participant (the bot)
        # We assume the message is FROM the user TO the bot (since we hook after user sends)
        # If the other participant is BotFather or IDBot, trigger logic.
        
        # Get participants
        # We need to query chat_participants properly.
        # Efficient way: check if bot is in chat participants.
        
        # Determine target bot
        target_bot_id = None
        # Simplified: check all participants
        parts = chat.participants
        for p in parts:
            if p.id == self.botfather_id:
                target_bot_id = self.botfather_id
                break
            if p.id == self.idbot_id:
                target_bot_id = self.idbot_id
                break
        
        if not target_bot_id:
            return None

        # Process logic
        response_text = None
        sender_id = message.sender_id
        content = message.content.strip()

        if target_bot_id == self.idbot_id:
            response_text = f"Your User ID: {sender_id}\nThis Chat ID: {chat_id}"
            
        elif target_bot_id == self.botfather_id:
            state = self.states.get(sender_id)
            
            if content == "/cancel":
                self.states[sender_id] = None
                response_text = "Operation cancelled."
                
            elif content == "/newbot":
                self.states[sender_id] = "WAITING_NAME"
                response_text = "Alright, a new bot. How are we going to call it? Please choose a name for your bot."
                
            elif state == "WAITING_NAME":
                self.temp_data[sender_id] = {"name": content}
                self.states[sender_id] = "WAITING_USERNAME"
                response_text = "Good. Now let's choose a username for your bot. It must end in 'bot'. Like this, for example: TetrisBot or tetris_bot."
                
            elif state == "WAITING_USERNAME":
                username = content
                if not username.lower().endswith("bot"):
                    response_text = "Invalid username. It must end in 'bot'."
                else:
                    # Create bot
                    name = self.temp_data.get(sender_id, {}).get("name")
                    
                    # Logic to create bot user and bot entry
                    if db.query(models.Bot).filter(models.Bot.username == username).first():
                        response_text = "Sorry, this username is already taken. Please try something different."
                    else:
                        try:
                            # Create Bot User
                            bot_user = models.User(
                                username=username,
                                email=f"{username}@bot.uroni",
                                hashed_password="BOT_NO_PASSWORD",
                                is_active=True,
                                is_verified=True,
                                bio=f"Bot created by user {sender_id}"
                            )
                            db.add(bot_user)
                            db.commit()
                            
                            # Create Bot Entry
                            token = str(uuid.uuid4()).replace("-", "")
                            new_bot = models.Bot(
                                token=token,
                                name=name,
                                username=username,
                                owner_id=sender_id
                            )
                            db.add(new_bot)
                            db.commit()
                            
                            response_text = f"Done! Congratulations on your new bot. You will find it at t.me/{username} (v1.0 mock).\n\nUse this token to access the HTTP API:\n{token}\n\nKeep your token secure and store it safely, it can be used by anyone to control your bot."
                            self.states[sender_id] = None
                        except Exception as e:
                            db.rollback()
                            response_text = f"Error creating bot: {str(e)}"
            else:
                response_text = "I don't understand that command. Send /newbot to create a new bot."

        if response_text:
            # Send response message
            resp_msg = models.Message(
                content=response_text,
                chat_id=chat_id,
                sender_id=target_bot_id,
                type="text"
            )
            db.add(resp_msg)
            db.commit()
            db.refresh(resp_msg)
            return resp_msg
            
        return None

system_bot_service = SystemBotService()
