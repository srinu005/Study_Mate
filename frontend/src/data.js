export const courses = [
  {id:"react", title:"React & Front-End Development", subject:"Computer Science", level:"Intermediate", progress:72, lessons:18, completed:13, icon:"⚛️", description:"Build modern component-based interfaces, manage state, and create responsive React applications."},
  {id:"db", title:"Database Systems", subject:"Computer Science", level:"Intermediate", progress:48, lessons:15, completed:7, icon:"🗄️", description:"Learn relational modelling, SQL, normalization, indexing, and practical database design."},
  {id:"python", title:"Python Programming", subject:"Programming", level:"Beginner", progress:86, lessons:20, completed:17, icon:"🐍", description:"Strengthen Python fundamentals with functions, collections, files, and problem solving."},
  {id:"networks", title:"Computer Networks", subject:"Computer Science", level:"Intermediate", progress:31, lessons:16, completed:5, icon:"🌐", description:"Understand protocols, addressing, routing, HTTP, DNS, and network troubleshooting."}
];

export const topics = [
  {id:1, courseId:"react", name:"Components & Props", duration:"24 min", status:"Mastered", score:92},
  {id:2, courseId:"react", name:"State & Events", duration:"31 min", status:"In progress", score:76},
  {id:3, courseId:"react", name:"Hooks & Effects", duration:"28 min", status:"Needs review", score:58},
  {id:4, courseId:"react", name:"Routing & Forms", duration:"35 min", status:"Not started", score:null}
];

export const quizQuestions = [
  {q:"Which hook is commonly used to store local component state?", options:["useMemo","useState","useEffect","useContext"], answer:1, explanation:"useState provides state variables and a setter for a React function component."},
  {q:"What is the main purpose of React keys in a list?", options:["Style list items","Encrypt data","Help React identify items","Create routes"], answer:2, explanation:"Keys help React identify which list items changed, were added, or removed."},
  {q:"Which prop convention is used to pass data from parent to child?", options:["Props","Routes","Reducers","Schemas"], answer:0, explanation:"Props are inputs passed from a parent component to its child."}
];

export const weekly = [54, 63, 48, 72, 80, 66, 74];
