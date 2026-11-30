import { useEffect } from "react";
import { WipeLink } from "../components/BlockWipe";
import { gyeotaeProject } from "../data/gyeotae";
import { siempreProject } from "../data/siempre";

const experience = [gyeotaeProject, siempreProject];

export default function AboutDetailPage() {
  useEffect(() => {
    document.title = "권희수 이력 — OBJECT IN PROGRESS";
    return () => { document.title = "OBJECT IN PROGRESS — 인터랙티브 UX/UI 포트폴리오"; };
  }, []);

  return (
    <main className="about">
      <div className="container about__container">
        <header className="about__copy about__detailIntro">
          <p className="tech">나의 이력</p>
          <h1>권희수</h1>
          <p className="about__lead">UX/UI 디자인 · 서비스 기획</p>
        </header>
        <div className="about__section about__credentials">
          <section className="about__project" aria-labelledby="education-title">
            <h2 id="education-title">학력</h2>
            <p className="about__role">동국대학교</p>
            <p>건축학 전공 · 졸업</p>
          </section>
          <section className="about__project" aria-labelledby="tools-title">
            <h2 id="tools-title">사용 프로그램</h2>
            <ul className="about__toolList">
              <li>Photoshop</li>
              <li>Illustrator</li>
              <li>Figma</li>
            </ul>
          </section>
          <section className="about__project" aria-labelledby="certification-title">
            <h2 id="certification-title">자격증</h2>
            <p className="about__role">GTQ 1급</p>
          </section>
        </div>
        <section className="about__section" aria-labelledby="roles-title">
          <h2 id="roles-title">활동 이력</h2>
          <div className="about__experience">
            {experience.map((project) => (
              <article key={project.id} className="about__project">
                <p className="tech">{project.period}</p>
                <h3>{project.title}</h3>
                <p className="about__role">{project.role}</p>
                <p>{project.content.overview.role}</p>
                <WipeLink to={`/projects/${project.id}/detail`} accent={project.accent} className="about__link">프로젝트 상세 보기</WipeLink>
              </article>
            ))}
          </div>
          <nav className="about__nav" aria-label="이력 페이지 이동">
            <WipeLink to="/about" className="btn">디자인 취향과 조립</WipeLink>
            <WipeLink to="/" className="btn">포트폴리오 홈</WipeLink>
          </nav>
        </section>
      </div>
    </main>
  );
}
