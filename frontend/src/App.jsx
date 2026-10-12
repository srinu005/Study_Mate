import React, {useEffect, useMemo, useState} from "react";
import {
  BookOpen, Brain, CheckCircle2, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, Compass, LayoutDashboard, Menu, MessageSquare, Moon, Play,
  Plus, Search, Send, Settings, Sparkles, Target, TrendingUp, X, Zap, LogOut
} from "lucide-react";
import {courses as fallbackCourses, topics as fallbackTopics, quizQuestions, weekly} from "./data";
import {api, setToken, getToken} from "./api";
import {LoginPage, RegisterPage} from "./Auth";

const navItems = [
  ["dashboard","Dashboard",LayoutDashboard],
  ["courses","Course Library",BookOpen],
  ["chat","Ask AI",MessageSquare],
  ["progress","Progress",TrendingUp]
];

function App(){
  const [page,setPage]=useState("landing");
  const [menu,setMenu]=useState(false);
  const [selectedCourse,setSelectedCourse]=useState(1);
  const [quizTopic,setQuizTopic]=useState("Hooks & Effects");
  const [quizScore,setQuizScore]=useState(null);
  const [courses,setCourses]=useState(fallbackCourses);
  const [topics,setTopics]=useState(fallbackTopics);
  const [progress,setProgress]=useState(null);
  const [loading,setLoading]=useState(false);
  const [apiError,setApiError]=useState("");
  const [authReady,setAuthReady]=useState(false);
  const [user,setUser]=useState(null);
  const [booting,setBooting]=useState(!!getToken());
  const [notice,setNotice]=useState("");

  useEffect(()=>{ window.scrollTo({top:0,behavior:"smooth"}); },[page]);

  const loadData=async()=>{
    setLoading(true); setApiError("");
    try{
      const cs=await api.getCourses();
      if(cs.length){
        const counts=await Promise.all(cs.map(c=>api.getTopics(c.id).then(t=>t.length).catch(()=>0)));
        setCourses(cs.map((c,i)=>({...c,progress:0,lessons:counts[i],completed:0,icon:"⚛️"})));
      }
      if(getToken()){ const p=await api.getProgress(); setProgress(p); }
    }catch(e){ setApiError(e.message); }
    finally{setLoading(false);}
  };

  const friendly=(e)=>e instanceof TypeError?new Error("Could not connect to the StudyMate API. Make sure the backend is running and try again."):e;
  const enter=async(accessToken)=>{
    setToken(accessToken);
    try{
      try{ await api.seed(); }catch(e){} // make sure starter course content exists
      const me=await api.me();
      setUser(me); setNotice(""); setAuthReady(true); setPage("dashboard");
      window.history.pushState({p:"dashboard"},"","#dashboard");
    }catch(e){ setToken(""); throw e; }
  };
  const doLogin=async(email,password)=>{
    try{ const t=await api.login(email,password); await enter(t.access_token); }catch(e){ throw friendly(e); }
  };
  const doRegister=async(name,email,password)=>{
    try{ await api.register(name,email,password); const t=await api.login(email,password); await enter(t.access_token); }catch(e){ throw friendly(e); }
  };
  const logout=(msg="")=>{
    setToken(""); setUser(null); setAuthReady(false); setProgress(null); setQuizScore(null);
    setNotice(msg); setPage(msg?"login":"landing"); setMenu(false);
    window.history.pushState({p:msg?"login":"landing"},"",msg?"#login":"#landing");
  };

  useEffect(()=>{
    if(!getToken()) return;
    api.me().then(u=>{
      setUser(u); setAuthReady(true);
      const p=location.hash.slice(1);
      setPage(p&&!["landing","login","register"].includes(p)?p:"dashboard");
    }).catch(()=>{}).finally(()=>setBooting(false));
  },[]);
  useEffect(()=>{
    const onLogout=()=>logout("Your session has expired. Please log in again.");
    window.addEventListener("studymate:logout",onLogout); return ()=>window.removeEventListener("studymate:logout",onLogout);
  },[]);
  useEffect(()=>{ if(user&&(page==="login"||page==="register")) setPage("dashboard"); },[user,page]);

  useEffect(()=>{ if(authReady) loadData(); },[authReady]);
  // keep analytics fresh: re-fetch whenever the user opens a page that shows them
  useEffect(()=>{ if(authReady&&(page==="progress"||page==="dashboard")) api.getProgress().then(setProgress).catch(()=>{}); },[page,authReady]);

  const go=(p,courseId=selectedCourse)=>{
    setSelectedCourse(courseId); setPage(p); setMenu(false);
    window.history.pushState({p},"",`#${p}`);
  };
  useEffect(()=>{
    const handler=()=>{const p=location.hash.slice(1); if(p) setPage(p)};
    window.addEventListener("popstate",handler); return ()=>window.removeEventListener("popstate",handler);
  },[]);

  const onStart=()=>go(user?"dashboard":"login");
  if(booting) return <div className="panel empty-chat" style={{margin:"80px auto",maxWidth:360}}><Sparkles size={24}/><strong>Loading…</strong></div>;
  if(page==="landing") return <Landing onStart={onStart} user={user} onLogin={()=>go("login")} onSignup={()=>go("register")}/>;
  if(!user && page==="register") return <RegisterPage onRegister={doRegister} goLogin={()=>go("login")} onBack={()=>go("landing")}/>;
  if(!user) return <LoginPage onLogin={doLogin} goRegister={()=>go("register")} onBack={()=>go("landing")} notice={notice}/>;
  return <Shell page={page} go={go} menu={menu} setMenu={setMenu} user={user} onLogout={()=>logout()}>
    {apiError && <div className="api-banner" role="alert">API: {apiError}</div>}
    {loading && <div className="api-loading">Syncing with StudyMate API…</div>}
    {page==="dashboard" && <Dashboard go={go} courses={courses} progress={progress} user={user}/>}
    {page==="courses" && <CourseLibrary go={go} courses={courses}/>}
    {page==="detail" && <CourseDetail courseId={selectedCourse} go={go} courses={courses}/>}
    {page==="chat" && <Chat/>}
    {page==="quiz" && <Quiz topic={quizTopic} setScore={setQuizScore} go={go} courseId={selectedCourse}/>}
    {page==="progress" && <Progress score={quizScore} progress={progress}/>}
  </Shell>;
}

function Landing({onStart,user,onLogin,onSignup}){
  return <div className="landing">
    <nav className="landing-nav container"><Brand/><div className="landing-links"><a href="#features">Features</a><a href="#how">How it works</a>{user?<button className="btn btn-primary" onClick={onStart}>Open Student App <ChevronRight size={17}/></button>:<><button className="link-btn" onClick={onLogin}>Log in</button><button className="btn btn-primary" onClick={onSignup}>Sign up <ChevronRight size={17}/></button></>}</div></nav>
    <main>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15}/> PERSONALIZED LEARNING, SIMPLIFIED</div>
          <h1>Your personal tutor for <span>every subject.</span></h1>
          <p>StudyMate combines structured courses, AI-powered doubt solving, and adaptive quizzes so you always know what to learn next.</p>
          <div className="hero-actions"><button className="btn btn-primary btn-lg" onClick={onStart}>Start learning <ChevronRight size={19}/></button><button className="btn btn-ghost btn-lg" onClick={()=>document.getElementById("features").scrollIntoView({behavior:"smooth"})}>Explore features</button></div>
          <div className="trust"><span><CheckCircle2 size={17}/> Course-grounded answers</span><span><CheckCircle2 size={17}/> Instant practice</span><span><CheckCircle2 size={17}/> Progress insights</span></div>
        </div>
        <div className="hero-card">
          <div className="mini-top"><span>Today’s study plan</span><span className="pill">3 tasks</span></div>
          <div className="study-card"><div className="study-icon purple"><Brain size={21}/></div><div><strong>Hooks & Effects</strong><small>React • 28 min</small></div><button className="round" onClick={onStart}><Play size={15} fill="currentColor"/></button></div>
          <div className="study-card"><div className="study-icon blue"><MessageSquare size={21}/></div><div><strong>Ask a doubt</strong><small>“Why useEffect runs twice?”</small></div><button className="round" onClick={onStart}><ChevronRight size={16}/></button></div>
          <div className="study-card"><div className="study-icon green"><Target size={21}/></div><div><strong>Quick quiz</strong><small>5 questions • 8 min</small></div><button className="round" onClick={onStart}><ChevronRight size={16}/></button></div>
          <div className="score-strip"><div><small>Weekly progress</small><strong>74%</strong></div><div className="progress"><i style={{width:"74%"}}/></div></div>
        </div>
      </section>
      <section id="features" className="section container"><div className="section-head center"><div className="eyebrow">ONE WORKSPACE</div><h2>Everything you need to study smarter</h2><p>Built around the dual-mode experience from the project plan: browse when you know the topic, ask when you are stuck.</p></div><div className="feature-grid"><Feature icon={BookOpen} title="Course Library" text="Organize subjects, topics, PDFs, videos, and learning resources in one place."/><Feature icon={MessageSquare} title="AI Doubt Solver" text="Ask questions in context and get clear, course-grounded explanations."/><Feature icon={Brain} title="AI Practice Quizzes" text="Turn any topic into fresh multiple-choice practice with instant feedback."/><Feature icon={TrendingUp} title="Progress Analytics" text="See score trends and weak topics, then turn insights into your next study action."/></div></section>
      <section id="how" className="how section"><div className="container"><div className="section-head center"><div className="eyebrow">HOW IT WORKS</div><h2>A simple loop that keeps you moving</h2></div><div className="steps"><Step n="01" title="Learn" text="Pick a topic from your course library and continue where you left off."/><Step n="02" title="Ask & Practice" text="Clear confusion with AI and test yourself with a targeted quiz."/><Step n="03" title="Improve" text="Review analytics and use weak-topic recommendations to plan next." /></div></div></section>
    </main>
    <footer className="footer"><div className="container"><Brand/><span>StudyMate • Week 2 Front-End Application</span></div></footer>
  </div>
}

function Feature({icon:Icon,title,text}){return <article className="feature"><div className="feature-icon"><Icon size={22}/></div><h3>{title}</h3><p>{text}</p></article>}
function Step({n,title,text}){return <div className="step"><b>{n}</b><h3>{title}</h3><p>{text}</p></div>}
function Brand(){return <div className="brand"><span className="brand-mark"><Sparkles size={18}/></span><span>Study<span>Mate</span></span></div>}

function Shell({page,go,menu,setMenu,user,onLogout,children}){
  const initials=(user?.name||"?").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join("");
  return <div className="app-shell"><header className="topbar"><div className="container topbar-inner"><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation">{menu?<X/>:<Menu/>}</button><Brand/><nav className={`app-nav ${menu?"open":""}`}>{navItems.map(([id,label,Icon])=><button key={id} className={page===id?"active":""} onClick={()=>go(id)}><Icon size={18}/>{label}</button>)}<button className={page==="quiz"?"active":""} onClick={()=>go("quiz")}><Brain size={18}/>Quiz</button></nav><div className="top-actions"><button className="icon-btn" aria-label="Search"><Search size={19}/></button><button className="icon-btn" aria-label="Toggle theme"><Moon size={18}/></button><button className="icon-btn logout-btn" onClick={onLogout} aria-label="Log out"><LogOut size={16}/><span>Log out</span></button><div className="avatar" title={user?.email}>{initials}</div></div></div></header><main className="main container">{children}</main></div>
}

function PageTitle({eyebrow,title,text,action}){return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{text&&<p>{text}</p>}</div>{action}</div>}

function Dashboard({go,courses,progress,user}){
  const first=(user?.name||"").split(" ")[0];
  return <><PageTitle eyebrow="WEDNESDAY, AUG 26" title={first?`Good morning, ${first} 👋`:"Good morning 👋"} text="Ready to make progress today? Here’s your personalized study snapshot." action={<button className="btn btn-primary" onClick={()=>go("chat")}><MessageSquare size={17}/> Ask a doubt</button>}/><div className="dashboard-grid"><section className="panel continue"><div className="panel-head"><div><span className="label">CONTINUE LEARNING</span><h2>Hooks & Effects</h2><p>React & Front-End Development • 28 min left</p></div><div className="course-logo">⚛️</div></div><div className="continue-bottom"><div className="progress"><i style={{width:"68%"}}/></div><span>68% complete</span><button className="btn btn-dark" onClick={()=>go("detail",courses[0]?.id)}>Continue <ChevronRight size={16}/></button></div></section><aside className="panel weekly-card"><div className="panel-head"><span className="label">THIS WEEK</span><TrendingUp size={19}/></div><strong>74%</strong><p>Learning goal completed</p><div className="mini-bars">{weekly.map((v,i)=><div key={i} className="bar-wrap"><i style={{height:`${v}%`}}/><small>{["M","T","W","T","F","S","S"][i]}</small></div>)}</div></aside></div><div className="section-head row"><div><span className="label">YOUR COURSES</span><h2>Keep building momentum</h2></div><button className="text-btn" onClick={()=>go("courses")}>View all <ChevronRight size={16}/></button></div><div className="course-grid">{courses.slice(0,3).map(c=><CourseCard key={c.id} c={c} go={go}/>)}</div><div className="dashboard-lower"><section className="panel"><div className="panel-head"><div><span className="label">TODAY'S PLAN</span><h2>3 focused tasks</h2></div><button className="icon-btn"><Plus size={18}/></button></div>{[["Hooks & Effects","React","28 min",Brain],["SQL Joins","Database Systems","24 min",BookOpen],["5-question quiz","React","8 min",Target]].map(([a,b,c,I],i)=><div className="plan-row" key={a}><div className="task-check">{i===0?<CheckCircle2 size={18}/>:<CircleHelp size={18}/>}</div><div><strong>{a}</strong><small>{b} • {c}</small></div><button className="round" onClick={()=>i===2?go("quiz"):go("detail",courses[0]?.id)}><ChevronRight size={15}/></button></div>)}</section><section className="panel"><div className="panel-head"><div><span className="label">NEEDS REVIEW</span><h2>Weak topics</h2></div><button className="text-btn" onClick={()=>go("progress")}>See analytics</button></div><div className="weak-row"><span className="topic-dot"/>Hooks & Effects <b>58%</b></div><div className="weak-row"><span className="topic-dot"/>Network Protocols <b>61%</b></div><div className="weak-row"><span className="topic-dot"/>SQL Joins <b>64%</b></div></section></div></>
}

function CourseCard({c,go}){return <button className="course-card" onClick={()=>go("detail",c.id)}><div className="course-card-top"><span className="course-emoji">{c.icon}</span><span className="pill">{c.progress}%</span></div><h3>{c.title}</h3><p>{c.completed} of {c.lessons} lessons complete</p><div className="progress"><i style={{width:`${c.progress}%`}}/></div><span className="course-link">Open course <ChevronRight size={15}/></span></button>}

function CourseLibrary({go,courses}){return <><PageTitle eyebrow="LEARN" title="Course Library" text="Browse your subjects and continue learning at your own pace." action={<div className="search-box"><Search size={17}/><input placeholder="Search courses..." aria-label="Search courses"/></div>}/><div className="filters"><button className="filter active">All courses</button><button className="filter">Computer Science</button><button className="filter">Programming</button></div><div className="course-grid library">{courses.map(c=><CourseCard key={c.id} c={c} go={go}/>)}</div></>}

function CourseDetail({courseId,go,courses}){const c=courses.find(x=>x.id===courseId)||courses[0]; const [ts,setTs]=useState([]); useEffect(()=>{if(c?.id) api.getTopics(c.id).then(r=>setTs(r.map(t=>({...t,duration:t.duration||`${t.duration_minutes} min`,status:t.status||"Not started"})))).catch(()=>setTs([]));},[c?.id]); return <><button className="back-btn" onClick={()=>go("courses")}><ChevronLeft size={17}/> Course library</button><div className="detail-hero"><div className="course-logo large">{c.icon}</div><div><div className="eyebrow">{c.subject.toUpperCase()} • {c.level.toUpperCase()}</div><h1>{c.title}</h1><p>{c.description}</p><div className="detail-meta"><span><BookOpen size={16}/> {ts.length||c.lessons} lessons</span><span><Clock3 size={16}/> ~6 hours</span><span><Target size={16}/> {c.progress}% complete</span></div></div></div><div className="section-head row"><div><span className="label">COURSE CONTENT</span><h2>Topics</h2></div><button className="btn btn-primary" onClick={()=>go("chat")}><MessageSquare size={17}/> Ask about this course</button></div><div className="topic-list">{ts.map((t,i)=><div className="topic-row" key={t.id}><div className="topic-number">{String(i+1).padStart(2,"0")}</div><div className="topic-main"><strong>{t.name}</strong><small>{t.duration} • {t.status}</small></div><div className={`status ${t.status.toLowerCase().replaceAll(" ","-")}`}>{t.status}</div>{t.score&&<b className="topic-score">{t.score}%</b>}<button className="round" onClick={()=>t.name==="Hooks & Effects"?go("quiz"):go("chat")}><ChevronRight size={16}/></button></div>)}</div></>}

function Chat(){
  const [messages,setMessages]=useState([]);
  const [input,setInput]=useState("");
  const [session,setSession]=useState(null);
  useEffect(()=>{api.createDoubtSession({topic_id:1,title:"StudyMate AI Tutor"}).then(s=>setSession(s)).catch(()=>{});},[]);
  const send=async()=>{
    if(!input.trim()||!session)return;
    const q=input.trim(); setInput("");
    setMessages(m=>[...m,{role:"user",text:q}]);
    try{
      const result=await api.askDoubt(session.id,q);
      setMessages(result.map(x=>({role:x.role==="assistant"?"ai":"user",text:x.content})));
    }catch(e){setMessages(m=>[...m,{role:"ai",text:"I couldn't reach the API right now. Please check that the backend is running."}]);}
  };
  return <div className="chat-layout"><aside className="chat-sidebar panel"><div className="panel-head"><div><span className="label">AI TUTOR</span><h2>Ask a doubt</h2></div><Sparkles size={18}/></div><label>Course context</label><div className="context active"><span>⚛️</span><div><strong>React & Front-End</strong><small>API connected</small></div><CheckCircle2 size={16}/></div></aside><section className="chat-main panel"><div className="chat-top"><div><span className="label">COURSE-GROUNDED AI</span><h2>StudyMate Tutor</h2></div><span className="status-dot">Online</span></div><div className="messages">{messages.length===0&&<div className="empty-chat"><Sparkles size={24}/><strong>Ask your first question</strong><p>Your message is sent to the FastAPI doubt-solving endpoint.</p></div>}{messages.map((m,i)=><div key={i} className={"message "+m.role}><div className="avatar">{m.role==="ai"?"AI":"You"}</div><div className="bubble">{m.text}</div></div>)}</div><div className="chat-input"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask a question about your course..." aria-label="Ask a question"/><button className="btn btn-primary" onClick={send}><Send size={17}/> Send</button></div></section></div>
}

function Quiz({topic,setScore,go,courseId}){
  const [quiz,setQuiz]=useState(null),[idx,setIdx]=useState(0),[answers,setAnswers]=useState({});
  useEffect(()=>{
    let alive=true;
    (async()=>{
      try{
        const ts=Number.isInteger(courseId)?await api.getTopics(courseId):[];
        const topicId=ts[0]?.id||1;
        const q=await api.generateQuiz(topicId,3);
        if(alive) setQuiz(q);
      }catch(e){ if(alive) setQuiz({questions:quizQuestions}); }
    })();
    return ()=>{alive=false;};
  },[courseId]);
  if(!quiz) return <div className="panel empty-chat"><Sparkles size={24}/><strong>Generating your API quiz…</strong></div>;
  const qs=quiz.questions||[], q=qs[idx], done=Object.keys(answers).length===qs.length;
  const finish=async()=>{try{const r=await api.submitQuiz(quiz.id,Object.values(answers));setScore(r.score);}catch(e){const s=qs.reduce((n,x,i)=>n+(answers[i]===x.answer?1:0),0);setScore(Math.round(s/qs.length*100));}};
  return <div className="quiz-wrap"><button className="back-btn" onClick={()=>go("dashboard")}><ChevronLeft size={17}/> Exit quiz</button><div className="quiz-head"><div><div className="eyebrow">API PRACTICE</div><h1>{topic}</h1><p>Generated by the StudyMate quiz service • {qs.length} questions</p></div><div className="quiz-counter"><strong>{idx+1}</strong><span>/ {qs.length}</span></div></div><div className="quiz-progress"><i style={{width:`${((idx+1)/qs.length)*100}%`}}/></div><div className="quiz-card panel"><span className="label">QUESTION {idx+1}</span><h2>{q.question||q.q}</h2><div className="options">{q.options.map((o,i)=><button className={answers[idx]===i?"selected":""} key={o} onClick={()=>setAnswers(a=>({...a,[idx]:i}))}><span>{String.fromCharCode(65+i)}</span>{o}{answers[idx]===i&&<CheckCircle2 size={19}/>}</button>)}</div>{answers[idx]!==undefined&&<div className="explanation"><Sparkles size={18}/><div><strong>Why?</strong><p>{q.explanation}</p></div></div>}<div className="quiz-actions">{idx>0&&<button className="btn btn-ghost" onClick={()=>setIdx(idx-1)}><ChevronLeft size={17}/> Previous</button>}<div/><button className="btn btn-primary" onClick={()=>idx<qs.length-1?setIdx(idx+1):finish()} disabled={answers[idx]===undefined}>{idx<qs.length-1?"Next":"Submit quiz"} <ChevronRight size={17}/></button></div></div></div>
}

function Progress({score,progress}){return <><PageTitle eyebrow="YOUR LEARNING" title="Progress & Analytics" text="Turn your learning data into your next best action." action={<button className="btn btn-primary"><Target size={17}/> Set weekly goal</button>}/><div className="metrics"><Metric label="Weekly progress" value="74%" sub="+8% vs last week" icon={TrendingUp}/><Metric label="Quizzes completed" value={progress?.quizzes_taken??"0"} sub="All time" icon={Brain}/><Metric label="Average score" value={progress?.quizzes_taken?`${progress.average_score}%`:"—"} sub={progress?.quizzes_taken?"Across all quizzes":"Take a quiz to see this"} icon={Target}/><Metric label="Doubts asked" value={progress?.doubts_asked??"0"} sub="All time" icon={MessageSquare}/></div><div className="analytics-grid"><section className="panel chart-card"><div className="panel-head"><div><span className="label">SCORE TREND</span><h2>Average quiz score</h2></div><span className="pill">Last 7 weeks</span></div><div className="line-chart">{[55,62,58,69,66,76,78].map((v,i)=><div className="chart-col" key={i}><div className="chart-value">{v}%</div><i style={{height:`${v-35}%`}}/><small>W{i+1}</small></div>)}</div></section><section className="panel subject-card"><div className="panel-head"><div><span className="label">BY SUBJECT</span><h2>Performance</h2></div></div>{[["React",84],["Python",91],["Databases",68],["Networks",61]].map(([n,v])=><div className="subject-row" key={n}><div><strong>{n}</strong><span>{v}%</span></div><div className="progress"><i style={{width:`${v}%`}}/></div></div>)}</section></div><section className="panel weak-panel"><div className="panel-head"><div><span className="label">NEXT ACTIONS</span><h2>Topics to review</h2><p>Focus here to improve your next quiz.</p></div><button className="text-btn">View all</button></div>{[["Hooks & Effects","React","58%","High priority"],["Network Protocols","Computer Networks","61%","High priority"],["SQL Joins","Database Systems","64%","Medium priority"]].map(([n,c,s,p])=><div className="review-row" key={n}><div className="review-icon"><CircleHelp size={19}/></div><div><strong>{n}</strong><small>{c} • Current score {s}</small></div><span className="priority">{p}</span><button className="btn btn-light">Review</button></div>)}</section></>}

function Metric({label,value,sub,icon:Icon}){return <div className="metric panel"><div className="metric-icon"><Icon size={19}/></div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>}
export default App;
