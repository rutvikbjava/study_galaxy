#!/usr/bin/env python3
"""
Test script for Study Galaxy AI API
This script tests all the AI endpoints to ensure they're working correctly
"""

import requests
import json
import time

API_BASE_URL = "http://localhost:5000/api"

def test_health_check():
    """Test the health check endpoint"""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{API_BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Health check passed")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to API server. Make sure it's running on localhost:5000")
        return False

def test_ai_tutor():
    """Test the AI tutor endpoint"""
    print("🦸‍♂️ Testing AI Tutor...")
    try:
        data = {
            "question": "What is photosynthesis?",
            "subject": "Biology",
            "session_id": "test_session"
        }
        response = requests.post(f"{API_BASE_URL}/ai-tutor", json=data)
        if response.status_code == 200:
            result = response.json()
            print("✅ AI Tutor test passed")
            print(f"   Response preview: {result['response'][:100]}...")
            return True
        else:
            print(f"❌ AI Tutor test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ AI Tutor test error: {e}")
        return False

def test_note_generator():
    """Test the note generator endpoint"""
    print("📝 Testing Note Generator...")
    try:
        data = {
            "topic": "Photosynthesis",
            "note_style": "outline"
        }
        response = requests.post(f"{API_BASE_URL}/generate-notes", json=data)
        if response.status_code == 200:
            result = response.json()
            print("✅ Note Generator test passed")
            print(f"   Generated notes preview: {result['notes'][:100]}...")
            return True
        else:
            print(f"❌ Note Generator test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Note Generator test error: {e}")
        return False

def test_practice_test():
    """Test the practice test generator endpoint"""
    print("🎯 Testing Practice Test Generator...")
    try:
        data = {
            "subject": "Mathematics",
            "difficulty": "medium",
            "question_count": 3
        }
        response = requests.post(f"{API_BASE_URL}/generate-test", json=data)
        if response.status_code == 200:
            result = response.json()
            print("✅ Practice Test Generator test passed")
            print(f"   Generated {len(result.get('questions', []))} questions")
            return True
        else:
            print(f"❌ Practice Test Generator test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Practice Test Generator test error: {e}")
        return False

def test_challenge_questions():
    """Test the challenge questions endpoint"""
    print("⚡ Testing Challenge Questions...")
    try:
        data = {
            "mode": "lightning",
            "question_count": 3
        }
        response = requests.post(f"{API_BASE_URL}/challenge-questions", json=data)
        if response.status_code == 200:
            result = response.json()
            print("✅ Challenge Questions test passed")
            print(f"   Generated {len(result.get('questions', []))} questions")
            return True
        else:
            print(f"❌ Challenge Questions test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Challenge Questions test error: {e}")
        return False

def test_subjects():
    """Test the subjects endpoint"""
    print("📚 Testing Subjects endpoint...")
    try:
        response = requests.get(f"{API_BASE_URL}/subjects")
        if response.status_code == 200:
            result = response.json()
            print("✅ Subjects test passed")
            print(f"   Available subjects: {len(result['subjects'])}")
            return True
        else:
            print(f"❌ Subjects test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Subjects test error: {e}")
        return False

def main():
    print("🧪 Study Galaxy AI API Test Suite")
    print("=" * 40)
    
    tests = [
        test_health_check,
        test_subjects,
        test_ai_tutor,
        test_note_generator,
        test_practice_test,
        test_challenge_questions
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        try:
            if test():
                passed += 1
            time.sleep(1)  # Small delay between tests
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
        print()
    
    print("=" * 40)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Your AI API is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the error messages above.")
        print("💡 Make sure the AI API server is running: python my_scripts.py")

if __name__ == "__main__":
    main()
