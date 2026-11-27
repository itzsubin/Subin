# Subin Ghimire - Portfolio

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E)

A modern, responsive, and interactive personal portfolio website built with React 19, CSS3 Modules, and Tailwind CSS. This project showcases my skills, experience, and projects with a seamless dark/light theme toggle, engaging animations, and a clean, professional design.

## Features

- **Dynamic Theme System**: 
  - Seamless Dark/Light mode toggle with persistent local storage preference.
  - Custom **Floating Particles** animation active in Dark Mode for visual depth.
- **Responsive Design**: Layouts adapt to mobile, tablet, and desktop screens.
- **Projects**: StudyPal, Allerly, and Cognivisor (in development). Project descriptions and technologies are maintained in `src/portfolioData.js`.
- **Optional Game Mode**: Explore the existing portfolio with a pixel astronaut, floating platforms, and collectible stars. The normal scrolling portfolio remains the default.
- **Interactive UI**:
  - Smooth scrolling navigation.
  - Custom cursor implementation for enhanced interactivity.
  - Hover effects and transitions using CSS Modules and Tailwind utilities.
- **Functional Contact Form**: Integrated with **Web3Forms** for real-time email delivery.
- **Modern Tech Stack**: Built with React 19, Lucide Icons, and React Icons for a polished look.

## Game Mode

Use **Game Mode** in the navigation to turn the platformer on or off. The portfolio remains available while playing, including the resume, project links, and contact form.

- Move with the left and right arrow keys or **A** and **D**; press **Space** to jump. On touch devices, use the on-screen controls.
- Platforms follow the page layout, and stars are placed near the introduction, skills, projects, and contact section. The astronaut can walk along an invisible floor above the footer.
- Use **Pause game** to pause and **Return to astronaut** to find the character after scrolling. Game keys are not captured while typing in the contact form.
- With reduced motion enabled, Game Mode provides a static section-navigation alternative.

The game is loaded only when enabled. Its code and styles are in `src/Game/`; the regular portfolio's shared project details, skills, and links are in `src/portfolioData.js`.

## Tech Stack

- **Frontend**: React 19, JSX
- **Styling**: 
  - **Native CSS Modules**: Main styling method for component isolation.
  - **CSS Variables**: Extensive use for theming and consistency.
  - **Tailwind CSS**: Utility classes (v3.4).
- **Icons**: Lucide React, React Icons
- **State Management**: React Context API (`ThemeContext`)
- **Structure**: Component-based architecture bootstrapped with `create-react-app`.
- **Utilities**: Axios, Web Vitals

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Install Node.js and npm before starting.

### Installation

1. **Open the project directory and install dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the root directory to configure the contact form. You'll need an access key from Web3Forms.
   ```env
   REACT_APP_WEB3FORMS_ACCESS_KEY=your_access_key_here
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000) to view it in your browser. The page will reload when you make changes.

## Project Structure

```text
.
├── public/                     # HTML entry point, favicon, and web manifest
├── src/
│   ├── Common/
│   │   ├── Cursor/cursor.jsx   # Interactive cursor effect
│   │   ├── Stars/              # Floating-particle component and styles
│   │   └── Theme/              # Theme context and preference handling
│   ├── Game/
│   │   ├── PlatformGame.jsx    # Platformer, controls, physics, and collectibles
│   │   └── PlatformGame.css    # Game-specific styles
│   ├── Sections/
│   │   ├── Navbar/             # Navigation and Game Mode toggle
│   │   ├── Media/              # Social links
│   │   ├── Subu/               # Introduction, resume, and theme toggle
│   │   ├── Skills/             # Skills section
│   │   ├── Projects/           # Project carousel and mobile cards
│   │   └── Contact/            # Contact form
│   ├── assets/                 # Images, icons, and resume
│   ├── portfolioData.js        # Project content, skills, and links
│   ├── App.jsx                 # Portfolio layout and lazy-loaded game
│   ├── App.css                 # Global styles and theme tokens
│   └── index.js                # React entry point
├── package.json                # Dependencies and npm scripts
├── package-lock.json           # Locked dependency versions
├── tailwind.config.js          # Tailwind configuration
└── README.md
```

Each section keeps its component and CSS module together. The game and visual effects have their own folders; project content is maintained separately in `portfolioData.js`.

## Scripts

- `npm start`: Runs the app in development mode.
- `npm run build`: Builds the app for production to the `build` folder. Use this for deployment.
- `npm test`: Launches the test runner in interactive watch mode.
- `npm run eject`: **Note: this is a one-way operation.** Removes the single build dependency from your project.

## Contact

**Subin Ghimire**  
📧 [subinghimire51@gmail.com](mailto:subinghimire51@gmail.com)

---

Developed with ❤️ by Subin Ghimire.
