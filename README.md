# Dayleaf

**Live demo** · [https://dayleaf-rafid.vercel.app/](https://dayleaf-rafid.vercel.app/)

Dayleaf is a personal to-do app built with HTML, CSS and vanilla JavaScript. The Today view brings together tasks due today and unfinished tasks from earlier dates.

![Dayleaf on desktop](screenshots/desktop.png)

## Features

- Create and edit tasks with notes, a due date and a time.
- Complete or reopen a task. Undo an accidental deletion.
- Star important tasks and organize work into color-coded lists.
- Switch between All tasks, Today, Upcoming, Important and Completed.
- Search titles, notes and list names in English or Bangla. Press `/` to focus search.
- Sort by due date, importance, title or creation time.
- Track progress in the current view.
- Use the app on desktop and mobile screens.

## Run locally

Open index.html in Chrome, or run `python -m http.server 5184 --bind 127.0.0.1` from the project directory and visit http://127.0.0.1:5184.

On first use, Dayleaf includes sample tasks. Open Settings and select **Remove unmodified sample tasks** to clear them. Tasks are saved in localStorage for the current browser profile and site address. Clearing site data removes them. There is no account or cross-device sync.

## Screenshots

[Add task](screenshots/add-task.png) · [Mobile layout](screenshots/mobile.png)

## Deployment

Serve the repository root as a static site on Vercel. No build command, packages or environment variables are required.

## Credits

Interface icons from [Lucide](https://lucide.dev) are distributed under the [included license](Lucide-LICENSE.txt).
