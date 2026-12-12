
import os
from dotenv import load_dotenv
from google import genai

# Load API key
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found!")

# Connect to Gemini
client = genai.Client(api_key=api_key)


def test_ai():

    response = client.interactions.create(
        model="gemini-3.5-flash-lite",
        input="Suggest one stylish casual outfit using black jeans and a white shirt."
    )

    print("COOL FOLKS AI STYLIST")
    print("---------------------")
    print(response.output_text)


if __name__ == "__main__":
    test_ai()
