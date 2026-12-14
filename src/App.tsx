import GitHubAnalytics from './components/GitHubAnalytics'

const projects = [
  {
    name: 'Employee Management System',
    description: 'Real-time employee records with instant updates and no page reloads.',
  },
  {
    name: 'Expense Tracker Pro',
    description: 'Recalculates and visualizes spending as entries are added.',
  },
  {
    name: 'Smart Inventory Management System',
    description: 'Dashboard logic for multi-condition inventory and stock tracking.',
  },
  {
    name: 'Inventory Management System',
    description: 'Streamlined item records and stock tracking.',
  },
  {
    name: 'Personal Finance Tracker',
    description: 'Visualizes income and expenses to reveal spending patterns.',
  },
  {
    name: 'Weather App',
    description: 'Location-based weather updates from a public API.',
  },
  {
    name: 'Movie Search App',
    description: 'Searches and filters movie data from a public API.',
  },
]

const githubRepositories = 'https://github.com/eljaybernaldez?tab=repositories'

const skills = [
  ['Programming', 'HTML5, CSS3, JavaScript'],
  ['Frameworks', 'React.js, Tailwind CSS'],
  ['Core concepts', 'Data structures, problem solving'],
  ['Tools', 'GitHub, Git, AI-assisted coding'],
]

function App() {
  return (
    <main className="page">
      <header className="intro">
        <div className="intro-heading">
          <img className="profile-photo" src="/images/profile-photo.jpg" alt="Eljay Bernaldez" />
          <div>
            <h1>Eljay Bernaldez</h1>
            <p className="location">Aspiring Frontend Developer based in the Philippines.</p>
          </div>
        </div>

        <div className="intro-copy">
          <p>
            I&apos;m a third-year Information Technology student at Sumulong College of Arts and
            Sciences. I build real-time dashboards and API-integrated web applications using
            HTML5, CSS3, JavaScript, and React.
          </p>
          <p>
            I&apos;m seeking an internship where I can contribute to real-world projects and keep
            growing toward full-stack development with the MERN stack.
          </p>
        </div>

        <nav className="social-links" aria-label="Social links">
          <a href="https://github.com/eljaybernaldez" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </header>

      <GitHubAnalytics />

      <section className="content-section projects" aria-labelledby="projects-heading">
        <h2 id="projects-heading">Projects</h2>
        <ul className="project-list">
          {projects.map((project) => (
            <li className="project-row" key={project.name}>
              <a href={githubRepositories} target="_blank" rel="noreferrer">
                {project.name}
              </a>
              <span className="project-description"> - {project.description}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="content-section education" aria-labelledby="education-heading">
        <h2 id="education-heading">Education</h2>
        <p className="education-row">
          <strong>Bachelor of Science in Information Technology</strong>
          <span> - Sumulong College of Arts and Sciences</span>
        </p>
        <p className="education-note">3rd Year Student</p>
      </section>

      <section className="content-section skills" aria-labelledby="skills-heading">
        <h2 id="skills-heading">Skills &amp; Expertise</h2>
        <ul className="skills-list">
          {skills.map(([label, detail]) => (
            <li key={label}>
              <strong>{label}</strong>
              <span> - {detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default App
