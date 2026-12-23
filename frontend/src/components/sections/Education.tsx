const EDUCATION = [
  ["Nov 2022 to Jun 2025", "Bachelor of Engineering, Artificial Intelligence and Machine Learning", "Savitribai Phule Pune University"],
  ["Jul 2019 to Oct 2022", "Diploma, Information Technology", "Shivnagar Vidya Prasarak Mandal's College of Engineering"],
];

export function Education() {
  return (
    <section id="education" className="wrap sec">
      <div className="split">
        <h2 className="h2">Education</h2>
        <ul className="rows">
          {EDUCATION.map(([period, degree, school]) => (
            <li key={degree} className="grid gap-x-6 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
              <p className="label">{period}</p>
              <div>
                <h3 className="h4">{degree}</h3>
                <p className="small">{school}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
