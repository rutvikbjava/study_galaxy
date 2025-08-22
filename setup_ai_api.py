#!/usr/bin/env python3
"""
Setup script for Study Galaxy AI API
This script installs required dependencies and starts the AI API server
"""

import subprocess
import sys
import os

def install_requirements():
    """Install required Python packages"""
    print("📦 Installing required packages...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ All packages installed successfully!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing packages: {e}")
        return False

def check_api_key():
    """Check if API key is configured"""
    print("🔑 Checking API configuration...")
    
    # Read the my_scripts.py file to check for API key
    try:
        with open('my_scripts.py', 'r') as f:
            content = f.read()
            if 'AIzaSyD_bMwDkXRF5v2xr7-2DtiB4x0APjMocDk' in content:
                print("✅ API key found in configuration")
                return True
            else:
                print("⚠️  API key not found. Please update the API_KEY variable in my_scripts.py")
                return False
    except FileNotFoundError:
        print("❌ my_scripts.py file not found")
        return False

def start_server():
    """Start the AI API server"""
    print("🚀 Starting Study Galaxy AI API server...")
    try:
        subprocess.run([sys.executable, "my_scripts.py"])
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")

def main():
    print("🌟 Study Galaxy AI API Setup")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not os.path.exists('my_scripts.py'):
        print("❌ Please run this script from the project directory containing my_scripts.py")
        return
    
    # Install requirements
    if not install_requirements():
        print("❌ Setup failed. Please check the error messages above.")
        return
    
    # Check API key
    if not check_api_key():
        print("⚠️  Please configure your Gemini API key before starting the server.")
        return
    
    print("\n🎉 Setup completed successfully!")
    print("\nThe AI API will provide the following features:")
    print("  🦸‍♂️ AI Tutor - Personalized explanations")
    print("  📝 Note Generator - Structured study notes")
    print("  🎯 Practice Tests - Custom test generation")
    print("  ⚡ Timed Challenges - Quick knowledge tests")
    print("  📊 Progress Analysis - Study insights")
    
    # Ask user if they want to start the server
    response = input("\n🚀 Would you like to start the AI API server now? (y/n): ").lower().strip()
    if response in ['y', 'yes']:
        start_server()
    else:
        print("\n💡 To start the server later, run: python my_scripts.py")
        print("🔗 The server will be available at: http://localhost:5000")

if __name__ == "__main__":
    main()
