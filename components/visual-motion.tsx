"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export function VisualMotion() {
 const pathname=usePathname();
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const main=document.querySelector("main#contenido");
  if(!main)return;
  main.animate([{opacity:.5},{opacity:1}],{duration:260,easing:"ease-out"});
  const observed=new WeakSet<Element>();
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries) if(e.isIntersecting){
    e.target.animate([{opacity:.25,transform:"translateY(18px)"},{opacity:1,transform:"translateY(0)"}],{duration:620,easing:"cubic-bezier(.2,.8,.2,1)"});
    observer.unobserve(e.target);
   }
  },{threshold:.12});
  const scan=()=>main.querySelectorAll(".of-reveal,.professional-card,.dashboard-metrics > a").forEach(el=>{if(!observed.has(el)){observed.add(el);observer.observe(el);}});
  scan();
  const mutation=new MutationObserver(scan);
  mutation.observe(main,{childList:true,subtree:true});
  return()=>{observer.disconnect();mutation.disconnect();};
 },[pathname]);
 return null;
}