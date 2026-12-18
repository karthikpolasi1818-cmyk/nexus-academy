export type Branch = {
  name: string;
  workplace: string;
  skills: string[];
  assignment: string;
  project: string;
};

const branch = (
  name: string,
  workplace: string,
  skills: string,
  assignment: string,
  project: string
): Branch => ({
  name,
  workplace,
  skills: skills.split("|"),
  assignment,
  project
});

export const departments: Record<string, Branch[]> = {
  "Engineering and Technology": [
    branch("Computer Science", "Software Company", "Programming|Algorithms|Databases|System Design", "Debug a failing application", "Enterprise Software Platform"),
    branch("Artificial Intelligence", "AI Research Company", "Machine Learning|Deep Learning|RAG|AI Agents", "Evaluate an unreliable AI model", "Intelligent AI Assistant"),
    branch("AI Systems Engineering", "AI Infrastructure Company", "Inference|Monitoring|APIs|MLOps", "Investigate an inference service outage", "Production AI Platform"),
    branch("Electronics and Communication", "Semiconductor Company", "Circuits|Signals|Communication|Embedded Systems", "Investigate signal distortion", "Smart Communication System"),
    branch("Electrical Engineering", "Power Generation Company", "Power Systems|Motors|Control Systems|Circuits", "Analyze an overloaded electrical network", "Smart Energy Management System"),
    branch("Mechanical Engineering", "Manufacturing Company", "Thermodynamics|CAD|Mechanics|Machine Design", "Investigate machine efficiency losses", "Predictive Maintenance System"),
    branch("Civil Engineering", "Construction Company", "Structures|Surveying|Materials|Planning", "Analyze a simulated structural loading problem", "Sustainable Building Design"),
    branch("Chemical Engineering", "Chemical Processing Plant", "Mass Transfer|Reactors|Thermodynamics|Process Control", "Investigate process efficiency", "Process Optimization Model"),
    branch("Aerospace Engineering", "Aircraft Engineering Company", "Aerodynamics|Propulsion|Flight Dynamics|Structures", "Analyze simulated aircraft performance", "Flight Performance Simulator"),
    branch("Automobile Engineering", "Automotive Company", "Vehicle Dynamics|EV Systems|Engines|Diagnostics", "Investigate vehicle energy consumption", "Electric Vehicle Simulator"),
    branch("Robotics", "Automation Company", "Kinematics|Sensors|Control|Automation", "Optimize a simulated robot trajectory", "Autonomous Robot Controller"),
    branch("Mechatronics", "Industrial Automation Company", "Mechanics|Electronics|Sensors|Control", "Diagnose a virtual automation fault", "Smart Manufacturing Cell"),
    branch("VLSI Engineering", "Chip Design Company", "Digital Logic|Verilog|Timing|Verification", "Debug a digital logic design", "Digital Processor Design"),
    branch("Embedded Systems", "IoT Company", "Microcontrollers|Sensors|Firmware|Protocols", "Investigate sensor communication failures", "Smart Monitoring Device"),
    branch("Biomedical Engineering", "Medical Technology Company", "Instrumentation|Signals|Sensors|Imaging", "Analyze synthetic biomedical signals", "Biomedical Monitoring Prototype"),
    branch("Biotechnology", "Biotechnology Laboratory", "Genetics|Bioinformatics|Bioprocessing|Research", "Analyze a synthetic biological dataset", "Biological Data Analysis Platform"),
    branch("Industrial Engineering", "Production Company", "Optimization|Quality|Scheduling|Operations", "Reduce a production bottleneck", "Factory Optimization System"),
    branch("Materials Engineering", "Materials Research Company", "Material Properties|Testing|Metallurgy|Failure Analysis", "Compare simulated material properties", "Material Selection System"),
    branch("Petroleum Engineering", "Energy Company", "Reservoirs|Fluid Flow|Production|Safety", "Analyze simulated reservoir performance", "Reservoir Analysis Model"),
    branch("Mining Engineering", "Mining Company", "Geology|Mine Planning|Operations|Safety", "Evaluate a virtual mine layout", "Mine Planning Simulator"),
    branch("Marine Engineering", "Marine Technology Company", "Propulsion|Fluid Mechanics|Ship Systems|Maintenance", "Investigate propulsion efficiency", "Marine Performance Dashboard"),
    branch("Agricultural Engineering", "Smart Farming Company", "Irrigation|Sensors|Soil|Automation", "Optimize simulated irrigation demand", "Smart Agriculture Platform"),
    branch("Environmental Engineering", "Environmental Consultancy", "Water Treatment|Pollution|Waste|Monitoring", "Analyze water quality data", "Environmental Monitoring System"),
    branch("Renewable Energy", "Clean Energy Company", "Solar|Wind|Storage|Energy Modeling", "Optimize renewable energy generation", "Renewable Energy Dashboard")
  ],

  "Science and Research": [
    branch("Physics", "Physics Laboratory", "Mechanics|Optics|Electricity|Experiments", "Analyze experimental measurements", "Physics Simulation"),
    branch("Chemistry", "Chemical Research Laboratory", "Reactions|Equilibrium|Kinetics|Analysis", "Interpret simulated reaction data", "Virtual Chemistry Investigation"),
    branch("Biology", "Life Sciences Laboratory", "Cells|Genetics|Ecology|Research", "Analyze population growth", "Biological Systems Model"),
    branch("Mathematics", "Mathematical Research Centre", "Algebra|Calculus|Linear Algebra|Optimization", "Solve an optimization problem", "Mathematical Modeling Toolkit"),
    branch("Statistics", "Research Analytics Company", "Probability|Inference|Regression|Sampling", "Evaluate a statistical hypothesis", "Statistical Analysis Platform"),
    branch("Astronomy", "Space Research Centre", "Orbits|Stars|Cosmology|Data Analysis", "Analyze simulated orbital data", "Orbital Simulator"),
    branch("Geology", "Geoscience Company", "Rocks|Mapping|Earth Systems|Minerals", "Interpret geological observations", "Geological Mapping Project"),
    branch("Bioinformatics", "Genomics Laboratory", "Sequences|Genomics|Statistics|Programming", "Compare synthetic DNA sequences", "Genomic Analysis Toolkit"),
    branch("Research Methodology", "Research Institute", "Hypotheses|Experiments|Literature|Reporting", "Design a reproducible experiment", "Research Investigation")
  ],

  "Medicine and Healthcare": [
    branch("Medicine", "Virtual Teaching Hospital", "Anatomy|Physiology|Clinical Reasoning|Ethics", "Review a fictional clinical case", "Educational Clinical Case Portfolio"),
    branch("Nursing", "Virtual Nursing Centre", "Patient Care|Communication|Safety|Documentation", "Evaluate a simulated care scenario", "Nursing Case Portfolio"),
    branch("Pharmacy", "Pharmaceutical Laboratory", "Pharmacology|Formulation|Safety|Research", "Analyze an educational drug information case", "Pharmacy Research Portfolio"),
    branch("Dentistry", "Virtual Dental Centre", "Oral Anatomy|Prevention|Case Analysis|Ethics", "Review a fictional dental case", "Dental Education Portfolio"),
    branch("Physiotherapy", "Virtual Rehabilitation Centre", "Movement|Anatomy|Assessment|Research", "Analyze a simulated movement dataset", "Rehabilitation Case Study"),
    branch("Nutrition", "Nutrition Research Centre", "Nutrients|Food Science|Statistics|Public Health", "Analyze a fictional nutrition dataset", "Nutrition Analysis Dashboard"),
    branch("Public Health", "Public Health Institute", "Epidemiology|Statistics|Policy|Prevention", "Analyze synthetic population health data", "Public Health Dashboard"),
    branch("Veterinary Science", "Virtual Veterinary Centre", "Animal Biology|Welfare|Research|Case Analysis", "Review a fictional animal health case", "Veterinary Case Portfolio")
  ],

  "Commerce and Management": [
    branch("Accounting", "Accounting Firm", "Bookkeeping|Financial Statements|Auditing|Tax Concepts", "Reconcile fictional company accounts", "Accounting Dashboard"),
    branch("Finance", "Financial Research Company", "Valuation|Risk|Budgeting|Modeling", "Evaluate a simulated company budget", "Financial Modeling Platform"),
    branch("Economics", "Economic Research Institute", "Microeconomics|Macroeconomics|Statistics|Policy", "Analyze simulated market changes", "Economic Research Dashboard"),
    branch("Business Administration", "Virtual Enterprise", "Strategy|Management|Operations|Leadership", "Resolve a fictional business problem", "Business Strategy Portfolio"),
    branch("Marketing", "Marketing Agency", "Campaigns|Analytics|Customers|Branding", "Evaluate campaign performance", "Marketing Analytics Platform"),
    branch("Human Resources", "HR Consultancy", "Recruitment|Training|Workforce|Ethics", "Design a fictional recruitment process", "HR Operations Dashboard"),
    branch("Supply Chain", "Logistics Company", "Inventory|Forecasting|Transport|Optimization", "Investigate an inventory shortage", "Supply Chain Simulator"),
    branch("Entrepreneurship", "Startup Incubator", "Validation|Business Models|Finance|Strategy", "Validate a fictional startup idea", "Startup Business Plan"),
    branch("Banking", "Virtual Bank", "Banking Operations|Risk|Compliance|Analytics", "Analyze synthetic transaction data", "Banking Operations Dashboard")
  ],

  "Arts and Professional Studies": [
    branch("Law", "Virtual Law Firm", "Legal Research|Contracts|Case Analysis|Ethics", "Analyze a fictional legal dispute", "Mock Legal Case Portfolio"),
    branch("Psychology", "Behavioral Research Centre", "Cognition|Research|Statistics|Ethics", "Analyze fictional research observations", "Psychology Research Portfolio"),
    branch("Sociology", "Social Research Institute", "Society|Surveys|Research|Analysis", "Analyze a synthetic social survey", "Social Research Report"),
    branch("Political Science", "Policy Research Institute", "Governance|Policy|Institutions|Research", "Compare fictional policy alternatives", "Policy Analysis Portfolio"),
    branch("History", "Historical Research Centre", "Sources|Chronology|Interpretation|Research", "Compare historical source evidence", "Historical Investigation"),
    branch("Geography", "Geospatial Company", "Mapping|GIS|Climate|Spatial Analysis", "Analyze a spatial dataset", "Geographic Analysis Project"),
    branch("Journalism", "Newsroom", "Reporting|Verification|Writing|Ethics", "Verify a fictional news report", "Journalism Portfolio"),
    branch("Education", "Virtual School", "Teaching|Assessment|Curriculum|Learning", "Design an interactive lesson", "Teaching Portfolio"),
    branch("Languages", "Language Learning Centre", "Reading|Writing|Speaking|Grammar", "Complete a communication scenario", "Language Proficiency Portfolio"),
    branch("Architecture", "Architecture Studio", "Design|Planning|Structures|Sustainability", "Evaluate a conceptual building layout", "Architectural Design Portfolio"),
    branch("Interior Design", "Design Studio", "Space|Lighting|Materials|Planning", "Optimize a virtual room layout", "Interior Design Portfolio"),
    branch("Fashion Design", "Fashion Studio", "Textiles|Design|Patterns|Sustainability", "Develop a garment concept", "Fashion Design Portfolio"),
    branch("Graphic Design", "Creative Agency", "Typography|Composition|Color|Branding", "Create a visual identity concept", "Graphic Design Portfolio"),
    branch("Film and Media", "Production Studio", "Storyboarding|Editing|Writing|Production", "Develop a fictional production plan", "Media Production Portfolio"),
    branch("Hospitality", "Virtual Hotel", "Service|Operations|Planning|Management", "Resolve a simulated service problem", "Hospitality Management Project")
  ]
};

export const stages = [
  "Concept Learning",
  "Guided Practice",
  "Independent Exercise",
  "Experiment",
  "Problem Solving",
  "Industry Assignment",
  "Mini Project",
  "Capstone Project",
  "Practical Assessment",
  "Portfolio Documentation"
];

export const levels = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Professional"
];