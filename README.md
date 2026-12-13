# Taskora – Personal Task Manager

Taskora is a modern, responsive personal task management application designed to help users organise daily activities, manage priorities, track deadlines, and stay productive.

## Features

- **Task Management:** Create, edit, delete, complete and undo tasks.
- **Task Priorities:** Organise tasks by High, Medium and Low priority.
- **Categories:** Group tasks into Personal, Work, Study, Shopping and Other.
- **Search:** Find tasks using keywords.
- **Filters:** View All, Pending, Completed and Overdue tasks.
- **Sorting:** Sort tasks by newest, oldest, due date, priority and alphabetical order.
- **Progress Tracking:** Monitor task completion and daily progress.
- **Overdue Detection:** Identify tasks that have passed their due date.
- **Dark and Light Mode:** Switch between themes.
- **Local Storage:** Keep tasks and theme preferences saved in the browser.
- **Responsive Design:** Use the application on desktop, tablet and mobile.
- **Input Validation:** Prevent empty and whitespace-only task titles.
- **Safe Rendering:** Display user input safely using DOM text methods.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Browser Local Storage

## Getting Started

### Prerequisites

- A modern web browser.
- Visual Studio Code or another code editor.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Syed-Bukhari139/Taskora.git
   ```

2. Open the project folder:

   ```bash
   cd Taskora
   ```

3. Open `index.html` in your browser.

Alternatively, use the Live Server extension in Visual Studio Code.

## Project Structure

```text
Taskora/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── styles.css
└── js/
    └── script.js
```

## Data Storage

Taskora uses browser Local Storage to save tasks and theme preferences.

- Tasks are stored locally in the browser.
- Theme preferences are saved locally.
- Data remains available after refreshing the page.
- Tasks are not synchronised between different devices or browsers.

## Testing

The application has been manually tested for:

- Task creation, editing and deletion.
- Completing and undoing tasks.
- Search, filters and sorting.
- Dark and light theme switching.
- Local Storage persistence.
- Overdue task detection.
- Input validation.
- Safe rendering of user input.
- Responsive layouts on different screen sizes.

## Future Improvements

- User authentication and accounts.
- Cloud database integration.
- Synchronisation across devices.
- Task reminders and notifications.
- Recurring tasks.
- Drag-and-drop task organisation.

## Author

**Syed Farooq Usman Bukhari**

- **GitHub:** https://github.com/Syed-Bukhari139
- **Portfolio:** https://syed-bukhari139.github.io/Portfolio-Website/
