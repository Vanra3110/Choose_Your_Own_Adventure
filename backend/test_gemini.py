import os
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from db.database import SessionLocal, create_tables
from core.story_generator import StoryGenerator

load_dotenv()
print("GOOGLE_API_KEY is present:", bool(os.environ.get("GOOGLE_API_KEY")))

create_tables()
db = SessionLocal()

try:
    print("Testing generate_story with Gemini...")
    story = StoryGenerator.generate_story(db, "test_session_123", "sci-fi")
    print("Success! Story title:", story.title)
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
