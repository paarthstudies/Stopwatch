# Pomodoro Timer

A sleek, browser-based Pomodoro timer designed to boost productivity using the Pomodoro Technique. This app helps you manage work sessions, short breaks, and long breaks with customizable durations, visual progress tracking, and persistent state across browser sessions.

## Features

### Core Functionality
- **Work Sessions**: Focused work periods with customizable lengths (15, 25, 30, or 45 minutes).
- **Break Sessions**: Short breaks (5, 10, or 15 minutes) and long breaks (15, 20, or 30 minutes) to recharge.
- **Automatic Transitions**: Sessions switch automatically when time runs out, with notifications and sound alerts.
- **Long-Break Cycles**: After completing 4 work sessions, the app triggers a long break to reset the cycle.

### User Experience
- **Circular Progress Animation**: Visual ring that fills as time progresses, providing a clear indication of session status.
- **Keyboard Shortcuts**: Quick controls for starting/pausing, resetting, and switching sessions without mouse interaction.
- **Notifications & Sound**: Desktop notifications (with permission) and a beep sound when sessions end.
- **Persistent State**: Timer state, settings, and progress are saved in localStorage, surviving browser refreshes or closures.

### Customization
- **Adjustable Durations**: Dropdown menus to set work, short break, and long break lengths.
- **Responsive Design**: Works on desktop and mobile devices with a clean, modern UI.

## Installation & Setup

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge) with JavaScript enabled.
- No server or dependencies required—it's a static web app.

### Running the App
1. Clone or download the project files:
   ```
   git clone https://github.com/yourusername/pomodoro-timer.git
   cd pomodoro-timer
   ```

2. Open `index.html` in your web browser:
   - Double-click the file, or
   - Use a local server (e.g., via VS Code Live Server extension) for better compatibility.

3. The app will load with default settings. Grant notification permissions when prompted for session-end alerts.

## Usage

### Basic Operation
1. **Select Durations**: Use the dropdowns to customize work, short break, and long break lengths.
2. **Start a Session**: Click the "Work" button or use the play button (▶) in the circle.
3. **Monitor Progress**: Watch the circular progress ring fill and the countdown timer.
4. **Automatic Transitions**: When a session ends, the app notifies you and switches to the next session.
5. **Pause/Resume**: Use the play/pause button or spacebar to control the timer.
6. **Reset**: Click "Reset" or press 'R' to restart from the beginning of a work session.

### Session Flow
- **Work Session** → **Short Break** (repeats for 4 cycles)
- After 4 work sessions → **Long Break**
- After long break → Back to **Work Session** (cycle resets)

### Keyboard Shortcuts
- **Space / Enter**: Start/Pause the timer
- **R**: Reset the timer
- **W**: Switch to Work session
- **B**: Switch to Break session

## Technologies Used

- **HTML5**: Structure and semantic markup
- **CSS3**: Styling, animations, and responsive design
- **JavaScript (ES6+)**: Logic, state management, localStorage, Web Audio API, and Notifications API
- **Web APIs**: localStorage for persistence, Notification API for alerts, AudioContext for sound

## Browser Compatibility

- **Chrome/Edge**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Full support (may require user interaction for audio)
- **Mobile Browsers**: Responsive design works on iOS Safari and Android Chrome

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes and test thoroughly.
4. Commit your changes: `git commit -m 'Add your feature'`
5. Push to the branch: `git push origin feature/your-feature`
6. Open a Pull Request.

### Development Notes
- Ensure changes work across browsers.
- Test notification permissions and audio playback.
- Follow the existing code style (ES6+, descriptive variable names).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by the Pomodoro Technique by Francesco Cirillo.
- Icons and UI elements designed for simplicity and focus.

---

For issues or feature requests, please open an issue on GitHub.