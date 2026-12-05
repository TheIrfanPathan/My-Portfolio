/* =========================================================
   PROJECTS — edit this list to update the Projects page
   and the "Selected projects" section on the home page.

   To add a project, copy the template below into the list:

   {
     title: 'Project name',
     category: 'bc',            // "bc" | "database" | "software"  (filters)
     cover: 'code',             // "code" | "db" | "web"           (artwork)
     year: '2026',
     summary: 'One or two sentences about the project.',
     highlights: ['Key point one', 'Key point two'],   // optional
     stack: ['AL', 'Codeunit'],
     chip: 'Build succeeded',   // optional label on "code" artwork
     tables: [                  // optional, for "db" artwork
       { name: 'customers', cols: [['id', 'PK'], ['name', '']] },
     ],
     repo: 'https://github.com/TheIrfanPathan/...',   // optional
     live: '',                                        // optional
     featured: true,            // also show on the home page (max 3)
   },

   Filters appear automatically once projects span 2+ categories.
   ========================================================= */
window.PROJECTS = [
  {
    title: "Personal Portfolio",
    category: "software",
    cover: "web",
    year: "2026",
    summary:
      "This website — a multi-page, responsive portfolio with a custom theme system and lightweight 3D effects.",
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "",
    live: "index.html",
    featured: true,
  },
];

window.PROJECT_CATEGORIES = {
  bc: "Business Central",
  database: "Database",
  software: "Software & Web",
};
