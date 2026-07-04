import os
from google import genai
from dotenv import load_dotenv

load_dotenv()
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

try:
    print("Fetching models list...")
    models = client.models.list()
    print("Available Models:")
    count = 0
    for m in models:
        methods = getattr(m, 'supported_generation_methods', [])
        print(f" - {m.name} (Supported methods: {methods})")
        count += 1
    print(f"Total models found: {count}")
except Exception as e:
    import traceback
    traceback.print_exc()
