from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
import json
import os
from datetime import datetime

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize Gemini client with your API key
# Try to get from environment variable first, fallback to hardcoded
API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyD_bMwDkXRF5v2xr7-2DtiB4x0APjMocDk")
client = genai.Client(api_key=API_KEY)

# Store active chat sessions (in production, use a database)
chat_sessions = {}

# AI Tutor endpoint
@app.route('/api/ai-tutor', methods=['POST'])
def ai_tutor():
    try:
        data = request.json
        question = data.get('question', '')
        subject = data.get('subject', '')
        session_id = data.get('session_id', 'default')

        if not question or not subject:
            return jsonify({'error': 'Question and subject are required'}), 400

        # Get or create chat session for this subject
        if session_id not in chat_sessions:
            chat_sessions[session_id] = client.chats.create(model="gemini-2.5-flash")

        chat = chat_sessions[session_id]

        # Create a detailed prompt for the AI tutor
        tutor_prompt = f"""You are an expert AI tutor specializing in {subject}.

        Student's question: {question}

        Please provide a comprehensive, educational response that:
        1. Directly answers the question
        2. Explains the underlying concepts clearly
        3. Provides relevant examples when helpful
        4. Uses appropriate academic language for the subject
        5. Encourages further learning

        Keep your response engaging and educational, suitable for a student learning {subject}."""

        # Send message to Gemini
        response = chat.send_message(tutor_prompt)

        return jsonify({
            'response': response.text,
            'timestamp': datetime.now().isoformat(),
            'subject': subject
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Note Generator endpoint
@app.route('/api/generate-notes', methods=['POST'])
def generate_notes():
    try:
        data = request.json
        topic = data.get('topic', '')
        input_text = data.get('input_text', '')
        note_style = data.get('note_style', 'outline')

        if not topic:
            return jsonify({'error': 'Topic is required'}), 400

        # Create a new chat session for note generation
        chat = client.chats.create(model="gemini-2.5-flash")

        # Style-specific prompts
        style_prompts = {
            'outline': 'Create a detailed outline format with main headings, subheadings, and bullet points',
            'mindmap': 'Create a mind map style structure with central topic and branching concepts',
            'flashcards': 'Create flashcard-style notes with questions and answers',
            'summary': 'Create concise summary points with key takeaways'
        }

        style_instruction = style_prompts.get(note_style, style_prompts['outline'])

        # Build the prompt
        if input_text:
            prompt = f"""Please generate comprehensive study notes for the topic "{topic}" based on the following source material:

Source Text: {input_text}

Instructions: {style_instruction}

Format the notes in markdown with:
- Clear headings and subheadings
- Key concepts highlighted
- Important definitions
- Examples where relevant
- Study tips at the end

Make the notes comprehensive yet easy to understand."""
        else:
            prompt = f"""Please generate comprehensive study notes for the topic "{topic}".

Instructions: {style_instruction}

Format the notes in markdown with:
- Clear headings and subheadings
- Key concepts and definitions
- Important principles and theories
- Real-world examples and applications
- Practice questions or study tips
- Summary of key takeaways

Make the notes educational, well-structured, and suitable for studying."""

        response = chat.send_message(prompt)

        return jsonify({
            'notes': response.text,
            'topic': topic,
            'style': note_style,
            'timestamp': datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Practice Test Generator endpoint
@app.route('/api/generate-test', methods=['POST'])
def generate_test():
    try:
        data = request.json
        subject = data.get('subject', '')
        difficulty = data.get('difficulty', 'medium')
        question_count = data.get('question_count', 10)

        if not subject:
            return jsonify({'error': 'Subject is required'}), 400

        # Create a new chat session for test generation
        chat = client.chats.create(model="gemini-2.5-flash")

        difficulty_descriptions = {
            'easy': 'basic concepts and fundamental knowledge',
            'medium': 'intermediate concepts requiring some analysis',
            'hard': 'advanced concepts requiring critical thinking and problem-solving'
        }

        difficulty_desc = difficulty_descriptions.get(difficulty, difficulty_descriptions['medium'])

        prompt = f"""Generate {question_count} multiple choice questions for {subject} at {difficulty} difficulty level focusing on {difficulty_desc}.

For each question, provide:
1. A clear, well-written question
2. Four answer options (A, B, C, D)
3. The correct answer
4. A brief explanation of why the answer is correct

Format your response as a JSON array with this structure:
[
  {{
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": "A",
    "explanation": "Brief explanation of the correct answer"
  }}
]

Make sure questions are educational, accurate, and appropriate for the {difficulty} difficulty level."""

        response = chat.send_message(prompt)

        # Try to parse the JSON response
        try:
            # Extract JSON from the response (remove any markdown formatting)
            response_text = response.text.strip()
            if response_text.startswith('```json'):
                response_text = response_text[7:]
            if response_text.endswith('```'):
                response_text = response_text[:-3]

            questions = json.loads(response_text.strip())

            return jsonify({
                'questions': questions,
                'subject': subject,
                'difficulty': difficulty,
                'total_questions': len(questions),
                'timestamp': datetime.now().isoformat()
            })

        except json.JSONDecodeError:
            # If JSON parsing fails, return a fallback response
            return jsonify({
                'questions': [],
                'subject': subject,
                'difficulty': difficulty,
                'error': 'Failed to parse generated questions',
                'raw_response': response.text
            })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Timed Challenge Questions endpoint
@app.route('/api/challenge-questions', methods=['POST'])
def challenge_questions():
    try:
        data = request.json
        mode = data.get('mode', 'lightning')
        question_count = data.get('question_count', 20)

        # Create a new chat session for challenge generation
        chat = client.chats.create(model="gemini-2.5-flash")

        mode_descriptions = {
            'lightning': 'quick mental math and basic knowledge questions',
            'sprint': 'fast-paced questions across multiple subjects',
            'marathon': 'endurance-based questions with varying difficulty',
            'blitz': 'rapid-fire questions requiring instant recall'
        }

        mode_desc = mode_descriptions.get(mode, mode_descriptions['lightning'])

        prompt = f"""Generate {question_count} {mode_desc} for a timed challenge game.

Requirements:
- Questions should be answerable quickly (within 10-15 seconds)
- Mix of subjects: math, science, history, geography, general knowledge
- Clear, concise questions with short answers
- Four multiple choice options each

Format as JSON array:
[
  {{
    "question": "Quick question text?",
    "options": ["A", "B", "C", "D"],
    "correct": "A",
    "category": "Math/Science/History/etc"
  }}
]

Focus on questions that test quick thinking and recall rather than complex analysis."""

        response = chat.send_message(prompt)

        # Try to parse the JSON response
        try:
            response_text = response.text.strip()
            if response_text.startswith('```json'):
                response_text = response_text[7:]
            if response_text.endswith('```'):
                response_text = response_text[:-3]

            questions = json.loads(response_text.strip())

            return jsonify({
                'questions': questions,
                'mode': mode,
                'total_questions': len(questions),
                'timestamp': datetime.now().isoformat()
            })

        except json.JSONDecodeError:
            # Return fallback questions if parsing fails
            fallback_questions = [
                {"question": "What is 15 + 27?", "options": ["42", "41", "43", "40"], "correct": "42", "category": "Math"},
                {"question": "What is the capital of France?", "options": ["London", "Berlin", "Paris", "Madrid"], "correct": "Paris", "category": "Geography"},
                {"question": "What is 8 × 7?", "options": ["54", "56", "58", "52"], "correct": "56", "category": "Math"}
            ]

            return jsonify({
                'questions': fallback_questions,
                'mode': mode,
                'total_questions': len(fallback_questions),
                'timestamp': datetime.now().isoformat(),
                'note': 'Using fallback questions due to parsing error'
            })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Progress Analysis endpoint
@app.route('/api/analyze-progress', methods=['POST'])
def analyze_progress():
    try:
        data = request.json
        study_data = data.get('study_data', {})

        # Create a new chat session for progress analysis
        chat = client.chats.create(model="gemini-2.5-flash")

        prompt = f"""Analyze the following study progress data and provide insights:

Study Data: {json.dumps(study_data, indent=2)}

Please provide:
1. Overall performance analysis
2. Strengths and areas for improvement
3. Study recommendations
4. Goal suggestions for improvement
5. Motivational insights

Format your response in a clear, encouraging manner that helps the student understand their progress and next steps."""

        response = chat.send_message(prompt)

        return jsonify({
            'analysis': response.text,
            'timestamp': datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'message': 'Study Galaxy AI API is running',
        'timestamp': datetime.now().isoformat()
    })

# Clear chat session endpoint
@app.route('/api/clear-session', methods=['POST'])
def clear_session():
    try:
        data = request.json
        session_id = data.get('session_id', 'default')

        if session_id in chat_sessions:
            del chat_sessions[session_id]

        return jsonify({
            'message': 'Session cleared successfully',
            'session_id': session_id
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Get available subjects endpoint
@app.route('/api/subjects', methods=['GET'])
def get_subjects():
    subjects = [
        'Mathematics', 'Physics', 'Chemistry', 'Biology',
        'History', 'Literature', 'Computer Science', 'Economics',
        'Geography', 'Psychology', 'Philosophy', 'Art History',
        'Political Science', 'Sociology', 'Statistics', 'Engineering'
    ]

    return jsonify({
        'subjects': subjects,
        'count': len(subjects)
    })

if __name__ == '__main__':
    print("🚀 Starting Study Galaxy AI API Server...")
    print("📚 Available endpoints:")
    print("  POST /api/ai-tutor - AI tutoring conversations")
    print("  POST /api/generate-notes - Generate study notes")
    print("  POST /api/generate-test - Generate practice tests")
    print("  POST /api/challenge-questions - Generate timed challenge questions")
    print("  POST /api/analyze-progress - Analyze study progress")
    print("  POST /api/clear-session - Clear chat session")
    print("  GET  /api/subjects - Get available subjects")
    print("  GET  /api/health - Health check")
    print("\n🌟 Server running on http://localhost:5000")
    print("🔗 CORS enabled for frontend integration")
    print("💡 Use Ctrl+C to stop the server\n")

    app.run(debug=True, host='0.0.0.0', port=5000)
