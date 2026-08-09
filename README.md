# 🎓 Study Assistant - Your Personal Study Companion

A smart, offline study helper that pops up instantly to answer your questions about subjects, assignments, and class schedules. No internet needed - it works completely on your laptop!

## ✨ What It Does

- **Quick Answers**: Ask about any subject, assignment, or unit topics
- **Timetable Helper**: Find out your next class instantly
- **Offline Only**: Works without internet - no API keys needed
- **Fast & Simple**: Press a hotkey and get answers in seconds
- **Customizable**: Add your own syllabus and timetable data

## 🚀 Getting Started

### Prerequisites
- Node.js installed on your computer
- Your syllabus and timetable data (JSON format)

### Installation

1. **Download or clone this project**
   ```bash
   git clone [your-repo-url]
   cd files
   ```

2. **Install the dependencies**
   ```bash
   npm install
   ```

3. **Run the application**
   ```bash
   npm start
   ```

That's it! The app will start running in the background.

## 🎯 How to Use

### Open the Assistant
Press **Ctrl+Shift+Space** (Windows/Linux) or **Cmd+Shift+Space** (Mac) from anywhere on your computer. The assistant window will pop up instantly!

### Ask Questions
Type your question in the input box and press **Enter**. Here are some examples:

**For Assignments:**
- `ADSL assignment 5` → Get details for assignment 5
- `CN lab assignments` → See all Computer Network Lab assignments
- `TOC assignments` → List all Theory of Computation assignments

**For Syllabus/Topics:**
- `TOC unit 3` → See topics for Unit 3
- `CN topics` → Get all Computer Network topics
- `ADSL syllabus` → View complete syllabus breakdown

**For Timetable:**
- `next lecture` → Find your next class today
- `today schedule` → See all classes for today

### Close the Assistant
- Press **Esc** key
- Click the **X** button
- Click anywhere outside the window

## 📁 Project Structure

```
files/
├── query_engine.py          # Python version of the query engine
├── query-engine.js           # JavaScript version (used by Electron app)
├── main.js                   # Main Electron application file
├── preload.js                # Bridge between web page and Electron
├── renderer.js               # Handles user interface interactions
├── index.html                # The user interface (what you see)
├── semester5_syllabus.json   # Your syllabus data
├── timetable.json            # Your class schedule
├── package.json              # Project configuration
├── startup.bat               # Quick start script (Windows)
└── README.md                 # This file
```

## 🛠️ Customization

### Change the Hotkey
Open `main.js` and find this line:
```javascript
const HOTKEY = "CommandOrControl+Shift+Space";
```
Change it to any key combination you prefer. For example:
```javascript
const HOTKEY = "CommandOrControl+Alt+A";
```

### Add Your Data

**Update Syllabus:**
Edit `semester5_syllabus.json` to add your subjects, assignments, and units. The format is:
```json
{
  "PCCO302": {
    "name": "Computer Network",
    "type": "Theory",
    "credits": 3,
    "units": [...],
    "assignments": [...]
  }
}
```

**Update Timetable:**
Edit `timetable.json` to match your weekly schedule:
```json
{
  "Monday": [
    {"time": "09:00", "subject": "Computer Network"},
    {"time": "11:00", "subject": "CN Lab"}
  ]
}
```

### Use Python Version
If you prefer Python over JavaScript, you can use `query_engine.py` directly:
```bash
python query_engine.py
```
This runs a command-line version of the assistant.

## 🌟 Features

- **Smart Subject Matching**: Type short names like "CN" or "ADSL" - it understands!
- **Assignment Details**: Get full problem statements, dates, and hours
- **Unit-wise Topics**: Break down syllabus by units with topics
- **Real-time Timetable**: Know what's coming next in your schedule
- **Case Insensitive**: Type in any case - it understands
- **Multiple Languages**: Available in both Python and JavaScript

## 🎨 Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Electron
- **Alternative**: Python (for command-line use)
- **Data Storage**: JSON files (easy to edit)

## 🤝 Contributing

Feel free to:
- Add new features
- Fix bugs
- Improve the documentation
- Share your custom data formats

## 📝 License

This project is open source and free to use for educational purposes.

## 💡 Tips

1. **Keep your data updated**: Regularly update your syllabus and timetable files
2. **Use shortcuts**: Memorize the hotkey for quick access
3. **Customize aliases**: Add subject nicknames that you use commonly
4. **Backup your data**: Keep copies of your JSON files safe

## 🐛 Troubleshooting

**App won't start?**
- Make sure Node.js is installed
- Run `npm install` again
- Check if port is already in use

**Hotkey not working?**
- Check if another app is using the same hotkey
- Change the hotkey in `main.js`
- Restart the application

**Data not loading?**
- Verify JSON file format is correct
- Check file paths in the code
- Make sure files are in the same directory

## 📚 Learn More

- [Electron Documentation](https://www.electronjs.org/docs)
- [Node.js Documentation](https://nodejs.org/docs)
- [Python Documentation](https://docs.python.org)

---

**Made with ❤️ for students who want to study smarter, not harder.**

If you find this helpful, please give it a ⭐ on GitHub!
