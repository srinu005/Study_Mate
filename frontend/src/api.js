import {makeApiUrl, buildHeaders, parseApiError} from "./api-utils";

const BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";
let token = localStorage.getItem("studymate_token") || "";

export const getToken=()=>token;
export const setToken=(value)=>{token=value||""; if(value)localStorage.setItem("studymate_token",value); else localStorage.removeItem("studymate_token");};

async function request(path,options={}){
  const headers=buildHeaders(token, options.headers||{});
  const res=await fetch(makeApiUrl(BASE,path),{...options,headers});
  if(res.status===401 && token && !options.noAuthRedirect){ setToken(""); window.dispatchEvent(new Event("studymate:logout")); }
  if(!res.ok) throw new Error((await parseApiError(res)) || "Request failed");
  if(res.status===204)return null;
  return res.json();
}
export const api={
  seed:async()=>{
    const res=await fetch(makeApiUrl(BASE.replace("/api/v1",""),"/api/v1/seed"),{method:"POST"});
    if(!res.ok) throw new Error((await parseApiError(res)) || "Seed request failed");
    return res.json();
  },
  login:(email,password)=>request("/auth/login",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({username:email,password})}),
  register:(name,email,password)=>request("/auth/register",{method:"POST",body:JSON.stringify({name,email,password})}),
  me:()=>request("/auth/me"),
  getCourses:()=>request("/courses"),
  getTopics:(id)=>request(`/courses/${id}/topics`),
  getProgress:()=>request("/progress"),
  createDoubtSession:(body)=>request("/doubts/sessions",{method:"POST",body:JSON.stringify(body)}),
  askDoubt:(id,content)=>request(`/doubts/sessions/${id}/messages`,{method:"POST",body:JSON.stringify({content})}),
  generateQuiz:(topic_id,count)=>request("/quizzes/generate",{method:"POST",body:JSON.stringify({topic_id,count})}),
  submitQuiz:(id,answers)=>request(`/quizzes/${id}/submit`,{method:"POST",body:JSON.stringify({answers})})
};
