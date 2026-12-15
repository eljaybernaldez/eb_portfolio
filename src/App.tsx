import GitHubAnalytics from './components/GitHubAnalytics'
import HeroScene from './components/HeroScene'
import { projects, githubRepositories } from './data/projects'

const skills = [
  ['Programming language', 'JavaScript'],
  ['Frontend', 'HTML5, CSS3'],
  ['Frameworks & libraries', 'React.js, Tailwind CSS'],
  ['Core concepts', 'Data structures, problem solving'],
  ['Tools', 'Git, GitHub, AI-assisted coding'],
]

function App() {
  const currentYear = new Date().getFullYear()

  return (
    <>
      <main className="page" id="top">
        <header className="intro">
          <div className="intro-content">
            <p className="eyebrow">DEVELOPER PORTFOLIO <span>·</span> PHILIPPINES</p>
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

            <nav className="social-links" aria-label="Portfolio links">
              <a href="#projects">Explore projects <span aria-hidden="true">↓</span></a>
              <a href="https://github.com/eljaybernaldez" target="_blank" rel="noreferrer">
                GitHub profile <span aria-hidden="true">↗</span>
              </a>
            </nav>
          </div>
          <HeroScene />
        </header>

      <GitHubAnalytics />

      <section className="content-section projects" id="projects" aria-labelledby="projects-heading">
        <h2 id="projects-heading">Projects</h2>
        <ul className="project-list">
          {projects.map((project, index) => (
            <li className="project-row" key={project.name}>
              <span className="project-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div className="project-copy">
                <a href={githubRepositories} target="_blank" rel="noreferrer">
                  {project.name}<span className="project-arrow" aria-hidden="true"> ↗</span>
                </a>
                <div className={`project-hover-preview project-hover-preview-${index + 1}`} aria-hidden="true">
                  <div className="project-preview-illustration">
                    <div className="project-preview-toolbar"><i /><i /><i /><span>PROJECT VIEW</span></div>
                    <div className="project-preview-body">
                      <div className="project-preview-rail"><i /><i /><i /><i /></div>
                      <div className="project-preview-content">
                        <span className="project-preview-heading" />
                        <div className="project-preview-metrics"><i /><i /><i /></div>
                        <div className="project-preview-chart"><i /><i /><i /><i /><i /><i /><i /></div>
                        <span className="project-preview-lines" />
                      </div>
                    </div>
                  </div>
                  <span className="project-preview-disclaimer">ILLUSTRATIVE PLACEHOLDER · NOT A SCREENSHOT</span>
                </div>
                <p className="project-description">{project.description}</p>
              </div>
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

      <footer className="page-footer">
        <div className="footer-intro">
          <p className="footer-name">Eljay Bernaldez</p>
          <p>Frontend Developer · Philippines</p>
          <p className="footer-availability">Open to internship opportunities</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
          <a href="#projects">Projects <span aria-hidden="true">↓</span></a>
          <a href="https://github.com/eljaybernaldez" target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <p className="footer-copyright">© {currentYear} Eljay Bernaldez</p>
      </footer>
    </>
  )
}

export default App
