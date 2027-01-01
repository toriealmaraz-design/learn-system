# NexusLearn Interactive Lesson Notes

FreeCodeCamp-style interactive lessons for the 7 basic courses.

## How to use
Open `index.html` in a browser. Pick a course and lesson from the sidebar. Edit the code in the editor, click **Run** to see the preview and test results.

## Courses
1. Basic English
2. Basic Math
3. Basic Science
4. Basic Computer Skills
5. Digital Literacy
6. Introduction to Artificial Intelligence
7. Coding Fundamentals for Kids

Each course has 6 lessons. Progress is saved in your browser (localStorage).

## Files
- `index.html` — app shell
- `styles.css` — styling
- `app.js` — navigation, editor, preview, test runner
- `lessons-data.js` — all lesson content
- `notes/` — detailed Markdown notes per course

## Tech notes
- No build step. Pure HTML/CSS/JS.
- Lessons run in a sandboxed iframe.
- Tests check DOM and code content.