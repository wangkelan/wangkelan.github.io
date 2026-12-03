"use strict";
window.addEventListener("load",()=>{
 const link=document.createElement("a");
 link.href="/index.html#work";link.textContent="← 返回作品目录";link.className="portfolio-case-return";
 const style=document.createElement("style");style.textContent=".portfolio-case-return{position:fixed;top:18px;left:18px;z-index:2147483647;padding:9px 15px;background:#fffdf8;color:#171512;border:1px solid #171512;border-radius:28px;font:600 14px/1.4 Microsoft YaHei,sans-serif;text-decoration:none;box-shadow:0 2px 8px #0002}.portfolio-case-return:hover{background:#f4efe6}.portfolio-case-return:focus-visible{outline:3px solid #4867d6;outline-offset:3px}@media(max-width:600px){.portfolio-case-return{top:8px;left:10px;font-size:13px;padding:8px 12px}}";
 document.head.append(style);document.body.append(link);
},{once:true});
