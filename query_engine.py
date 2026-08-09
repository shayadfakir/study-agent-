"""
Query Engine - Python Version
This is the brain of our study assistant. It reads your syllabus and timetable files
and answers your questions about subjects, assignments, and class schedules.
"""

import json
import os
from datetime import datetime
from pathlib import Path

# File paths - where we keep your data
SYLLABUS_FILE = Path(__file__).parent / "semester5_syllabus.json"
TIMETABLE_FILE = Path(__file__).parent / "timetable.json"

# This helps us understand when you type short names like "cn" instead of "PCCO302"
SUBJECT_ALIASES = {
    "toc": "PCCO301", "theory of computation": "PCCO301",
    "cn": "PCCO302", "computer network": "PCCO302", "computer networks": "PCCO302",
    "cn lab": "PCCO303", "computer network lab": "PCCO303", "computer network laboratory": "PCCO303",
    "wt lab": "PCCO304", "web tech": "PCCO304", "web technology": "PCCO304", "web technology laboratory": "PCCO304",
    "adsl": "PCCO305", "ads": "PCCO305", "applied data structures": "PCCO305", "data structures": "PCCO305",
    "aml": "PECO311C", "applied machine learning": "PECO311C", "ml theory": "PECO311C",
    "aml lab": "PECO312C", "applied machine learning lab": "PECO312C", "ml lab": "PECO312C", "amlis": "PECO312C",
    "iot": "MDCO321", "internet of things": "MDCO321",
    "e-business": "OECO331A", "ebusiness": "OECO331A", "oe": "OECO331A",
    "cr": "SECO361", "corporate readiness": "SECO361",
    "mini project": "SECO365", "skill enhancement": "SECO365",
    "python": "HOCO391", "advanced python": "HOCO391", "honors": "HOCO391"
}


def load_syllabus():
    """Read the syllabus file and return it as a dictionary."""
    try:
        with open(SYLLABUS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def load_timetable():
    """Read the timetable file and return it as a dictionary."""
    try:
        with open(TIMETABLE_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def find_subject_code(text, syllabus):
    """
    Figure out which subject the user is asking about.
    We check if they typed the exact code, a nickname, or part of the subject name.
    """
    text_lower = text.lower()
    
    # First, check if they typed the exact subject code
    for code in syllabus.keys():
        if code.lower() in text_lower:
            return code
    
    # Then check if they used a nickname like "cn" or "adsl"
    # We sort by length so "cn lab" matches before "cn"
    alias_keys = sorted(SUBJECT_ALIASES.keys(), key=len, reverse=True)
    for alias in alias_keys:
        if alias in text_lower:
            return SUBJECT_ALIASES[alias]
    
    # Finally, check if they typed part of the subject name
    for code, subject in syllabus.items():
        if subject.get('name', '').lower() in text_lower:
            return code
    
    return None


def get_assignment_number(text):
    """Extract the assignment number from the user's question."""
    import re
    match = re.search(r'assignment\s*#?\s*(\d+)|(\d+)\s*(st|nd|rd|th)?\s*assignment', text, re.IGNORECASE)
    if match:
        return int(match.group(1) or match.group(2))
    return None


def get_unit_number(text):
    """Extract the unit number from the user's question."""
    import re
    match = re.search(r'unit\s*#?\s*(\d+|[ivx]+)', text, re.IGNORECASE)
    if not match:
        return None
    
    raw = match.group(1).lower()
    roman_map = {'i': 1, 'ii': 2, 'iii': 3, 'iv': 4, 'v': 5}
    return roman_map.get(raw, int(raw))


def user_wants_assignments(text):
    """Check if the user is asking about assignments."""
    keywords = ['assignment', 'problem statement', 'lab work', 'practical']
    return any(keyword in text.lower() for keyword in keywords)


def user_wants_topics(text):
    """Check if the user is asking about syllabus topics."""
    keywords = ['topic', 'syllabus', 'unit', 'chapter', 'curriculum']
    return any(keyword in text.lower() for keyword in keywords)


def format_assignment_info(assignment):
    """Make the assignment information look nice and readable."""
    output = f"Assignment {assignment['num']}: {assignment['task']}"
    
    # Add dates if they exist
    if assignment.get('dates') and assignment['dates'][0] != '-':
        output += f"\n(Date: {', '.join(assignment['dates'])})"
    
    # Add hours if they exist
    if assignment.get('hours'):
        output += f"\n({assignment['hours']} hrs)"
    
    return output


def format_unit_info(unit):
    """Make the unit information look nice and readable."""
    return f"Unit {unit['unit']}: {unit['title']} ({unit['hours']} hrs)\nTopics: {unit['topics']}"


def get_next_lecture():
    """Find out what your next class is today."""
    timetable = load_timetable()
    
    if not timetable:
        return "No timetable file found."
    
    now = datetime.now()
    days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    today = days[now.weekday()]
    current_time = now.strftime("%H:%M")
    
    today_classes = timetable.get(today, [])
    
    # Find the first class that hasn't started yet
    for class_info in today_classes:
        if class_info.get('time', '') > current_time:
            return f"Next lecture today ({today}): {class_info['subject']} at {class_info['time']}."
    
    return f"No more lectures today ({today})."


def answer_question(question):
    """
    This is the main function that answers your questions.
    It figures out what you want and gives you the right information.
    """
    text = question.strip() if question else ""
    
    if not text:
        return "Please type a question. For example: 'ADSL assignment 5' or 'TOC unit 3 topics'."
    
    # Check if they want to know about the next class
    if 'next lecture' in text.lower() or 'next class' in text.lower():
        return get_next_lecture()
    
    # Load the syllabus data
    syllabus = load_syllabus()
    
    # Figure out which subject they're asking about
    subject_code = find_subject_code(text, syllabus)
    
    if not subject_code:
        known_subjects = ', '.join(syllabus.keys())
        return f"Sorry, I couldn't find that subject in '{text}'.\nKnown subjects: {known_subjects}"
    
    subject = syllabus[subject_code]
    assignment_num = get_assignment_number(text)
    unit_num = get_unit_number(text)
    
    # If they asked for a specific assignment number
    if assignment_num is not None and subject.get('assignments'):
        assignment = next((a for a in subject['assignments'] if a['num'] == assignment_num), None)
        if not assignment:
            total = len(subject['assignments'])
            return f"{subject_code} ({subject['name']}) doesn't have assignment #{assignment_num}. It has {total} assignments total."
        return f"{subject_code}: {subject['name']}\n\n{format_assignment_info(assignment)}"
    
    # If they asked for a specific unit
    if unit_num is not None and subject.get('units'):
        roman_numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
        unit = next((u for u in subject['units'] 
                    if u['unit'] == roman_numerals[unit_num - 1] or u['unit'] == str(unit_num)), None)
        if not unit:
            return f"{subject_code} ({subject['name']}) doesn't have Unit {unit_num}."
        return f"{subject_code}: {subject['name']}\n\n{format_unit_info(unit)}"
    
    # If they want all assignments
    if user_wants_assignments(text):
        if not subject.get('assignments'):
            return f"{subject_code} ({subject['name']}) is a theory subject with no lab assignments."
        
        assignments_list = '\n\n'.join([format_assignment_info(a) for a in subject['assignments']])
        note = f"\n\nNote: {subject['note']}" if subject.get('note') else ""
        return f"{subject_code}: {subject['name']} — All Assignments\n\n{assignments_list}{note}"
    
    # If they want syllabus topics
    if user_wants_topics(text) or subject.get('units'):
        if not subject.get('units'):
            if subject.get('assignments'):
                assignments_list = '\n\n'.join([format_assignment_info(a) for a in subject['assignments']])
                return f"{subject_code}: {subject['name']} — All Assignments\n\n{assignments_list}"
            return f"{subject_code} ({subject['name']}) has no unit-wise topics on file."
        
        units_list = '\n\n'.join([format_unit_info(u) for u in subject['units']])
        return f"{subject_code}: {subject['name']} — Syllabus\n\n{units_list}"
    
    # Default: show everything about the subject
    output = f"{subject_code}: {subject['name']} ({subject.get('type', '')}, {subject.get('credits', '')} credits)\n{subject.get('scheme', '')}"
    
    if subject.get('units'):
        units_list = '\n\n'.join([format_unit_info(u) for u in subject['units']])
        output += f"\n\n{units_list}"
    
    if subject.get('assignments'):
        assignments_list = '\n\n'.join([format_assignment_info(a) for a in subject['assignments']])
        output += f"\n\nAssignments:\n{assignments_list}"
    
    return output


# For testing the code directly
if __name__ == "__main__":
    print("Study Assistant - Query Engine")
    print("Type 'exit' to quit\n")
    
    while True:
        question = input("Ask me something: ")
        if question.lower() == 'exit':
            break
        print(answer_question(question))
        print()
